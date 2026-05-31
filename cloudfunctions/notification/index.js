const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

function success(data, msg = '成功') { return { code: 0, message: msg, data } }
function error(msg, code = -1) { return { code, message: msg, data: null } }

exports.main = async (event, context) => {
    const { action, data } = event
    const { OPENID } = cloud.getWXContext()

    const userRes = await db.collection('users').where({ openid: OPENID }).get()
    const userId = userRes.data[0] ? userRes.data[0]._id : null

    try {
        switch (action) {
            case 'list': {
                if (!userId) {
                    // 未登录返回空数据，避免前端 401 弹 Toast 干扰页面
                    return success({ list: [], total: 0, unread: 0 })
                }
                const { page = 1, limit = 20 } = data || {}

                // 并行执行两个 count 查询，减少等待时间
                const [countRes, unreadRes, listRes] = await Promise.all([
                    db.collection('notifications').where({ user_id: userId }).count(),
                    db.collection('notifications').where({ user_id: userId, is_read: false }).count(),
                    db.collection('notifications').where({ user_id: userId })
                        .orderBy('created_at', 'desc')
                        .skip((page - 1) * limit).limit(limit).get()
                ])

                return success({
                    list: listRes.data.map(item => ({ ...item, id: item._id })),
                    total: countRes.total,
                    unread: unreadRes.total
                })
            }

            case 'markRead': {
                if (!userId) return error('未登录', 401)
                if (data.id) {
                    await db.collection('notifications').doc(data.id).update({
                        data: { is_read: true }
                    })
                } else {
                    await db.collection('notifications').where({
                        user_id: userId,
                        is_read: false
                    }).update({ data: { is_read: true } })
                }
                return success(null, '已标记已读')
            }

            case 'delete': {
                if (!userId) return error('未登录', 401)
                const notif = await db.collection('notifications').doc(data.id).get()
                if (!notif.data || notif.data.user_id !== userId) return error('无权限', 403)
                await db.collection('notifications').doc(data.id).remove()
                return success(null, '删除成功')
            }

            case 'sendSubscribe': {
                // 发送订阅消息（需要用户授权）
                const { touser, templateId, page, data: msgData } = data
                try {
                    await cloud.openapi.subscribeMessage.send({
                        touser,
                        templateId,
                        page,
                        data: msgData
                    })
                    return success(null, '发送成功')
                } catch (e) {
                    console.error('订阅消息发送失败:', e)
                    return error('用户未授权订阅消息', 400)
                }
            }

            case 'notifyMembers': {
                // 团长一键通知所有团员（站内通知 + 订阅消息）
                if (!userId) return error('未登录', 401)
                const { activity_id, title, content } = data || {}
                if (!activity_id || !title) return error('缺少参数', 400)

                // 检查是否是团长
                const activityDoc = await db.collection('activities').doc(activity_id).get()
                if (!activityDoc.data) return error('活动不存在', 404)
                if (activityDoc.data.creator_id !== userId) return error('无权限', 403)

                // 获取所有 confirmed 团员
                const regs = await db.collection('registrations').where({
                    activity_id,
                    status: 'confirmed'
                }).get()

                const memberIds = regs.data.map(r => r.user_id).filter(Boolean)
                if (memberIds.length === 0) return error('暂无团员可通知', 400)

                // 批量插入站内通知
                const now = db.serverDate()
                await Promise.all(memberIds.map(mid =>
                    db.collection('notifications').add({
                        data: {
                            user_id: mid,
                            type: 'leader_broadcast',
                            title,
                            content: content || '',
                            related_id: activity_id,
                            is_read: false,
                            created_at: now
                        }
                    })
                ))

                return success({ sentCount: memberIds.length }, '通知已发送')
            }

            case 'remindBeforeStart': {
                // 活动开始前提醒（由定时触发器调用）
                const { activity_id } = data || {}
                if (!activity_id) return error('缺少活动ID', 400)

                const activityDoc = await db.collection('activities').doc(activity_id).get()
                if (!activityDoc.data) return error('活动不存在', 404)
                const activity = activityDoc.data

                // 获取所有 confirmed 团员
                const regs = await db.collection('registrations').where({
                    activity_id,
                    status: 'confirmed'
                }).get()

                const memberIds = regs.data.map(r => r.user_id).filter(Boolean)
                if (memberIds.length === 0) return success({ sentCount: 0 })

                // 获取团员 openid
                const usersRes = await db.collection('users').where({
                    _id: _.in(memberIds)
                }).get()

                const now = db.serverDate()
                let sentCount = 0

                await Promise.all(usersRes.data.map(async (u) => {
                    // 站内通知
                    await db.collection('notifications').add({
                        data: {
                            user_id: u._id,
                            type: 'activity_reminder',
                            title: '活动即将开始',
                            content: `「${activity.name || activity.title}」即将开始，请做好准备`,
                            related_id: activity_id,
                            is_read: false,
                            created_at: now
                        }
                    })
                    sentCount++
                }))

                return success({ sentCount }, '提醒已发送')
            }

            default: return error('未知操作', 400)
        }
    } catch (err) {
        console.error('notification error:', err)
        return error(err.message, 500)
    }
}
