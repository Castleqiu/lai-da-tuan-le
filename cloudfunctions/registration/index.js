const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

function success(data, msg = '成功') { return { code: 0, message: msg, data } }
function error(msg, code = -1) { return { code, message: msg, data: null } }

exports.main = async (event, context) => {
    const { action, data } = event
    const { OPENID } = cloud.getWXContext()

    let userRes = await db.collection('users').where({ openid: OPENID }).get()
    let userId
    if (userRes.data.length === 0) {
        const result = await db.collection('users').add({
            data: {
                openid: OPENID,
                nickName: '微信用户',
                avatarUrl: '',
                phone: '',
                is_admin: false,
                created_at: db.serverDate(),
                updated_at: db.serverDate()
            }
        })
        userId = result._id
    } else {
        userId = userRes.data[0]._id
    }

    try {
        switch (action) {
            case 'join': {
                if (!userId) return error('未登录', 401)
                const activity = await db.collection('activities').doc(data.activity_id).get()
                if (!activity.data) return error('活动不存在', 404)
                if (activity.data.status !== 'approved') return error('活动不可报名', 400)
                const exist = await db.collection('registrations').where({ activity_id: data.activity_id, user_id: userId }).get()
                if (exist.data.length > 0) return error('已报名', 400)
                const char = await db.collection('characters').doc(data.character_id).get()
                if (!char.data || char.data.user_id !== userId) return error('角色不存在', 400)
                const status = activity.data.auto_approve ? 'confirmed' : 'pending'
                const addRes = await db.collection('registrations').add({
                    data: {
                        activity_id: data.activity_id,
                        user_id: userId,
                        character_id: data.character_id,
                        role: char.data.role,
                        class_name: char.data.class_name,
                        status,
                        created_at: db.serverDate()
                    }
                })
                const finalCount = await db.collection('registrations').where({ activity_id: data.activity_id, status: _.in(['confirmed', 'pending']) }).count()
                if (finalCount.total > activity.data.max_members) {
                    await db.collection('registrations').doc(addRes._id).remove()
                    return error('人数已满', 400)
                }
                const actDoc = activity.data || {}
                const actTitle = (typeof actDoc.title === 'string' && actDoc.title.trim())
                    || (typeof actDoc.name === 'string' && actDoc.name.trim())
                    || (typeof actDoc.dungeon === 'string' && actDoc.dungeon.trim())
                    || (typeof actDoc.raid_name === 'string' && actDoc.raid_name.trim())
                    || '活动'
                const actDate = actDoc.start_time ? String(actDoc.start_time).split(' ')[0] : ''
                const creator = await db.collection('users').doc(actDoc.creator_id).get()
                if (creator.data) {
                    await db.collection('notifications').add({
                        data: {
                            user_id: creator.data._id,
                            type: status === 'confirmed' ? 'registration_success' : 'registration_pending',
                            title: status === 'confirmed' ? '新成员加入' : '新报名待审核',
                            content: `${char.data.name} 报名了「${actTitle}」${actDate ? `(${actDate})` : ''}`,
                            related_id: data.activity_id,
                            registration_id: addRes._id,
                            extra_data: { activity_id: data.activity_id, registration_id: addRes._id },
                            is_read: false,
                            created_at: db.serverDate()
                        }
                    })
                }
                return success(null, status === 'confirmed' ? '报名成功' : '报名成功，等待审核')
            }

            case 'cancel': {
                if (!userId) return error('未登录', 401)
                const reg = await db.collection('registrations').where({ activity_id: data.activity_id, user_id: userId }).get()
                if (reg.data.length === 0) return error('未报名', 404)
                await db.collection('registrations').doc(reg.data[0]._id).remove()
                return success(null, '取消报名成功')
            }

            case 'approve': {
                if (!userId) return error('未登录', 401)
                const activity = await db.collection('activities').doc(data.activity_id).get()
                if (!activity.data) return error('活动不存在', 404)
                if (activity.data.creator_id !== userId) return error('无权限', 403)
                const regDoc = await db.collection('registrations').doc(data.registration_id).get()
                if (!regDoc.data) return error('报名记录不存在', 404)
                if (regDoc.data.status === 'rejected') return error('已被拒绝', 400)
                const alreadyConfirmed = regDoc.data.status === 'confirmed'
                if (!alreadyConfirmed) {
                    await db.collection('registrations').doc(data.registration_id).update({
                        data: { status: 'confirmed', updated_at: db.serverDate() }
                    })
                }
                try {
                    await db.collection('notifications').where({
                        'extra_data.registration_id': data.registration_id,
                        type: _.in(['registration_pending', 'registration_success'])
                    }).update({
                        data: { is_read: true, updated_at: db.serverDate() }
                    })
                } catch (e) {
                    console.error('标记通知已读失败', e)
                }
                if (alreadyConfirmed) return success(null, '已审核通过')
                const actDoc2 = activity.data || {}
                const actTitle2 = (typeof actDoc2.title === 'string' && actDoc2.title.trim())
                    || (typeof actDoc2.name === 'string' && actDoc2.name.trim())
                    || (typeof actDoc2.dungeon === 'string' && actDoc2.dungeon.trim())
                    || (typeof actDoc2.raid_name === 'string' && actDoc2.raid_name.trim())
                    || '活动'
                const actDate2 = actDoc2.start_time ? String(actDoc2.start_time).split(' ')[0] : ''
                if (regDoc.data) {
                    await db.collection('notifications').add({
                        data: {
                            user_id: regDoc.data.user_id,
                            type: 'registration_approved',
                            title: '报名通过',
                            content: `你在「${actTitle2}」${actDate2 ? `(${actDate2})` : ''}的报名已通过审核`,
                            related_id: data.activity_id,
                            is_read: false,
                            created_at: db.serverDate()
                        }
                    })
                }
                return success(null, '审核通过')
            }

            case 'reject': {
                if (!userId) return error('未登录', 401)
                const activity = await db.collection('activities').doc(data.activity_id).get()
                if (!activity.data) return error('活动不存在', 404)
                if (activity.data.creator_id !== userId) return error('无权限', 403)
                const rejectRegDoc = await db.collection('registrations').doc(data.registration_id).get()
                if (!rejectRegDoc.data) return error('报名记录不存在', 404)
                if (rejectRegDoc.data.status === 'confirmed') return error('已审核通过，无法拒绝', 400)
                const alreadyRejected = rejectRegDoc.data.status === 'rejected'
                if (!alreadyRejected) {
                    await db.collection('registrations').doc(data.registration_id).update({
                        data: { status: 'rejected', updated_at: db.serverDate() }
                    })
                }
                try {
                    await db.collection('notifications').where({
                        'extra_data.registration_id': data.registration_id,
                        type: _.in(['registration_pending', 'registration_success'])
                    }).update({
                        data: { is_read: true, updated_at: db.serverDate() }
                    })
                } catch (e) {
                    console.error('标记通知已读失败', e)
                }
                if (alreadyRejected) return success(null, '已拒绝')
                const actDoc3 = activity.data || {}
                const actTitle3 = (typeof actDoc3.title === 'string' && actDoc3.title.trim())
                    || (typeof actDoc3.name === 'string' && actDoc3.name.trim())
                    || (typeof actDoc3.dungeon === 'string' && actDoc3.dungeon.trim())
                    || (typeof actDoc3.raid_name === 'string' && actDoc3.raid_name.trim())
                    || '活动'
                const actDate3 = actDoc3.start_time ? String(actDoc3.start_time).split(' ')[0] : ''
                if (rejectRegDoc.data) {
                    await db.collection('notifications').add({
                        data: {
                            user_id: rejectRegDoc.data.user_id,
                            type: 'registration_rejected',
                            title: '报名被拒绝',
                            content: `你在「${actTitle3}」${actDate3 ? `(${actDate3})` : ''}的报名申请已被团长拒绝`,
                            related_id: data.activity_id,
                            is_read: false,
                            created_at: db.serverDate()
                        }
                    })
                }
                return success(null, '已拒绝')
            }

            case 'remove': {
                if (!userId) return error('未登录', 401)
                const activity = await db.collection('activities').doc(data.activity_id).get()
                if (!activity.data) return error('活动不存在', 404)
                if (activity.data.creator_id !== userId) return error('无权限', 403)
                await db.collection('registrations').doc(data.registration_id).remove()
                return success(null, '移除成功')
            }

            case 'myList': {
                if (!userId) return error('未登录', 401)
                const regs = await db.collection('registrations').where({ user_id: userId }).orderBy('created_at', 'desc').get()
                const activityIds = regs.data.map(r => r.activity_id)
                let actMap = {}
                let countMap = {}
                if (activityIds.length > 0) {
                    const actsRes = await db.collection('activities').where({ _id: _.in(activityIds) }).get()
                    actMap = Object.fromEntries(actsRes.data.map(a => [a._id, a]))
                    try {
                        const regsCountRes = await db.collection('registrations').where({ activity_id: _.in(activityIds), status: 'confirmed' }).get()
                        for (const reg of regsCountRes.data) countMap[reg.activity_id] = (countMap[reg.activity_id] || 0) + 1
                    } catch (e) { console.error('报名统计查询失败', e) }
                }
                const list = regs.data.map(r => {
                    const act = actMap[r.activity_id] || null
                    let activity = null
                    if (act) {
                        activity = {
                            ...act, id: act._id,
                            joined_count: (countMap[act._id] || 0) + 1,
                            arranged_count: (act.squad_assignments || []).length,
                            preset_count: (act.squad_requirements || []).filter(s => s && (s.class || s.specialization)).length || (act.requirements || []).reduce((sum, r) => sum + (r.count || 0), 0) || 0
                        }
                    }
                    return { ...r, id: r._id, activity }
                })
                return success({ list, total: list.length })
            }

            default: return error('未知操作', 400)
        }
    } catch (err) {
        console.error('registration error:', err)
        return error(err.message, 500)
    }
}
