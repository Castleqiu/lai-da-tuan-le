const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

function success(data, msg = '成功') { return { code: 0, message: msg, data } }
function error(msg, code = -1) { return { code, message: msg, data: null } }

exports.main = async (event, context) => {
    const { action, data } = event
    const { OPENID } = cloud.getWXContext()

    // 获取或创建当前用户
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
        // 公共函数：计算活动预设人数
        function calcPresetCount(item) {
            if (item.squad_requirements && item.squad_requirements.length > 0) {
                return item.squad_requirements.filter(s => s && (s.class || s.specialization)).length
            }
            if (item.requirements) {
                return item.requirements.reduce((sum, r) => sum + (r.count || 0), 0)
            }
            return 0
        }

        switch (action) {
            case 'list': {
                const { status, raid, page = 1, limit = 20, sort, date, mine } = data || {}
                let where = {}
                if (status) where.status = status
                if (raid) where.raid_name = raid
                if (mine) where.creator_id = userId

                // 日期筛选：匹配 start_time 的前半部分
                // 兼容有/无前导零格式：2026-04-26、2026-4-26、2026/04/26、2026/4/26
                // 同时兼容后面带时间的情况：2026-04-26 19:00:00
                if (date) {
                    const [y, m, d] = date.split(/[-/]/)
                    const monthPattern = m.replace(/^0/, '') + (m.startsWith('0') ? '|' + m : '')
                    const dayPattern = d.replace(/^0/, '') + (d.startsWith('0') ? '|' + d : '')
                    const regexp = `^${y}[-/]0?(${monthPattern})[-/]0?(${dayPattern})($|[ T])`
                    where.start_time = db.RegExp({
                        regexp: regexp,
                        options: 'i'
                    })
                }

                const countRes = await db.collection('activities').where(where).count()
                const listRes = await db.collection('activities').where(where)
                    .orderBy('start_time', 'asc')
                    .skip((page - 1) * limit).limit(limit).get()

                // 批量查询所有活动的 confirmed 报名人数（避免聚合查询在真机上因无索引而超时）
                const ids = listRes.data.map(i => i._id)
                let countMap = {}
                if (ids.length > 0) {
                    try {
                        const regsRes = await db.collection('registrations')
                            .where({ activity_id: _.in(ids), status: 'confirmed' })
                            .get()
                        for (const reg of regsRes.data) {
                            countMap[reg.activity_id] = (countMap[reg.activity_id] || 0) + 1
                        }
                    } catch (e) {
                        console.error('报名查询失败', e)
                    }
                }

                const activities = listRes.data.map(item => {
                    const joinedCount = countMap[item._id] || 0
                    const presetCount = calcPresetCount(item)
                    return {
                        ...item,
                        dungeon: item.dungeon || item.raid_name || '',
                        joined_count: joinedCount,
                        preset_count: presetCount,
                        id: item._id
                    }
                })

                // 热门排序：按 (joined_count + weight) 降序
                if (sort === 'hot') {
                    activities.sort((a, b) => {
                        const hotA = (a.joined_count || 0) + (a.weight || 0)
                        const hotB = (b.joined_count || 0) + (b.weight || 0)
                        return hotB - hotA
                    })
                }

                return success({
                    list: activities,
                    total: countRes.total,
                    page,
                    totalPages: Math.ceil(countRes.total / limit)
                })
            }

            case 'getDetail': {
                const activityDoc = await db.collection('activities').doc(data.id).get()
                if (!activityDoc.data) return error('活动不存在', 404)
                const activity = activityDoc.data

                // 获取报名列表
                const regs = await db.collection('registrations').where({
                    activity_id: data.id
                }).get()

                // 获取角色信息
                const regList = await Promise.all(regs.data.map(async (r) => {
                    let char = null
                    if (r.character_id) {
                        const c = await db.collection('characters').doc(r.character_id).get().catch(() => null)
                        char = c ? c.data : null
                    }
                    const u = await db.collection('users').doc(r.user_id).get().catch(() => null)
                    return {
                        ...r,
                        id: r._id,
                        character: char,
                        user: u ? { nickName: u.data.nickName, avatarUrl: u.data.avatarUrl } : null
                    }
                }))

                // 获取团长信息
                let leader = null
                let leaderChar = null
                if (activity.creator_id) {
                    const leaderRes = await db.collection('users').doc(activity.creator_id).get().catch(() => null)
                    leader = leaderRes ? leaderRes.data : null
                    // 查找团长的默认角色
                    const charRes = await db.collection('characters').where({
                        user_id: activity.creator_id,
                        is_default: true
                    }).limit(1).get().catch(() => null)
                    if (charRes && charRes.data.length > 0) {
                        leaderChar = charRes.data[0]
                    } else {
                        // 没有默认角色则取第一个
                        const firstChar = await db.collection('characters').where({
                            user_id: activity.creator_id
                        }).limit(1).get().catch(() => null)
                        if (firstChar && firstChar.data.length > 0) {
                            leaderChar = firstChar.data[0]
                        }
                    }
                }

                // 检查当前用户报名状态
                const myReg = regList.find(r => r.user_id === userId)
                const isRegistered = !!myReg

                // 已确认团员列表
                const members = regList.filter(r => r.status === 'confirmed')
                // 团队规模 = confirmed 团员数（不含团长）
                const joinedCount = members.length
                const pendingCount = regList.filter(r => r.status === 'pending').length

                // 检查是否是团长
                const isLeader = activity.creator_id === userId

                // 转换职业需求为旧格式兼容
                const classNeeds = activity.requirements
                    ? activity.requirements.map(r => ({ name: r.class, count: r.count }))
                    : []

                const presetCount = calcPresetCount(activity)

                // 兼容字段封装
                const result = {
                    ...activity,
                    id: activity._id,
                    name: activity.title || activity.name || '',
                    raid_name: activity.dungeon || activity.raid_name || '',
                    leader_nickname: leader?.nickName || leader?.nickname || '未知团长',
                    leader_avatar: leader?.avatarUrl || '/images/default-avatar.png',
                    leader_game_id: leader?.game_id || '',
                    leader_character: leaderChar ? {
                        name: leaderChar.name || leaderChar.character_name || '',
                        realm: leaderChar.server || leaderChar.realm || '-',
                        il: leaderChar.item_level || '-',
                        talent: leaderChar.talent_name || leaderChar.spec || '-'
                    } : null,
                    isLeader,
                    is_registered: isRegistered,
                    my_registration: myReg || null,
                    hasJoined: isRegistered,
                    joinedCharacter: myReg?.character || null,
                    joinedCount,
                    pendingCount,
                    preset_count: presetCount,
                    canJoin: !isRegistered && members.length < ((activity.max_members || 40) - 1),
                    joinBtnText: members.length >= ((activity.max_members || 40) - 1) ? '已满员' : '立即报名',
                    class_needs: classNeeds,
                    squad_requirements: activity.squad_requirements || [],
                    requirements: activity.requirements || [],
                    squad_assignments: activity.squad_assignments || [],
                    registrations: regList,
                    members
                }

                return success(result)
            }

            case 'create': {
                if (!userId) return error('未登录', 401)

                const newActivity = {
                    ...data,
                    creator_id: userId,
                    status: 'pending',
                    created_at: db.serverDate(),
                    updated_at: db.serverDate()
                }

                const res = await db.collection('activities').add({ data: newActivity })

                // 发送通知给管理员
                const admins = await db.collection('users').where({ is_admin: true }).get()
                for (const admin of admins.data) {
                    await db.collection('notifications').add({
                        data: {
                            user_id: admin._id,
                            type: 'activity_pending',
                            title: '新活动待审核',
                            content: `「${data.title || data.name || '新活动'}」等待审核`,
                            related_id: res._id,
                            is_read: false,
                            created_at: db.serverDate()
                        }
                    })
                }

                return success({ id: res._id }, '创建成功，等待审核')
            }

            case 'update': {
                if (!userId) return error('未登录', 401)
                const activity = await db.collection('activities').doc(data.id).get()
                if (!activity.data) return error('活动不存在', 404)
                if (activity.data.creator_id !== userId) return error('无权限', 403)

                const updateData = { ...data, updated_at: db.serverDate() }
                delete updateData.id

                await db.collection('activities').doc(data.id).update({ data: updateData })
                return success(null, '更新成功')
            }

            case 'delete': {
                if (!userId) return error('未登录', 401)
                const activity = await db.collection('activities').doc(data.id).get()
                if (!activity.data) return error('活动不存在', 404)
                if (activity.data.creator_id !== userId) return error('无权限', 403)

                await db.collection('activities').doc(data.id).remove()
                await db.collection('registrations').where({ activity_id: data.id }).remove()
                await db.collection('notifications').where({ related_id: data.id }).remove()
                return success(null, '删除成功')
            }

            case 'calendar': {
                const { year, month, user_id } = data || {}
                if (!year || !month) return error('缺少年月参数', 400)

                // 匹配该月的所有 start_time，兼容有/无前导零
                const monthNum = String(month).padStart(2, '0')
                const regexp = `^${year}[-/]0?(${monthNum}|${String(Number(month))})[-/]`

                const list = await db.collection('activities')
                    .where({
                        start_time: db.RegExp({ regexp, options: 'i' })
                    })
                    .get()

                // 如果有用户ID，查询该用户的报名状态
                let userRegs = {}
                if (user_id) {
                    const regList = await db.collection('registrations')
                        .where({ user_id })
                        .get()
                    for (const reg of regList.data) {
                        userRegs[reg.activity_id] = reg.status
                    }
                }

                const marks = {}
                for (const item of list.data) {
                    const dateMatch = item.start_time.match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/)
                    if (dateMatch) {
                        const dateStr = `${dateMatch[1]}-${String(dateMatch[2]).padStart(2, '0')}-${String(dateMatch[3]).padStart(2, '0')}`
                        if (!marks[dateStr]) marks[dateStr] = {}

                        // 判断用户报名状态
                        const regStatus = userRegs[item._id]
                        if (regStatus === 'confirmed') {
                            marks[dateStr].is_joined = true
                        } else if (regStatus === 'pending') {
                            marks[dateStr].is_queued = true
                        } else {
                            marks[dateStr].has_new = true
                        }
                    }
                }
                return success(marks)
            }

            case 'checkReminders': {
                // 定时触发器调用：检查即将开始的活动并发送提醒
                // 查找未来30分钟内开始且未发送过提醒的活动
                const now = new Date()
                const thirtyMinLater = new Date(now.getTime() + 30 * 60 * 1000)
                const oneMinAgo = new Date(now.getTime() - 60 * 1000)

                // 格式化时间为字符串匹配 start_time 格式
                const fmt = (d) => {
                    const y = d.getFullYear()
                    const m = String(d.getMonth() + 1).padStart(2, '0')
                    const day = String(d.getDate()).padStart(2, '0')
                    const h = String(d.getHours()).padStart(2, '0')
                    const min = String(d.getMinutes()).padStart(2, '0')
                    return `${y}-${m}-${day} ${h}:${min}`
                }

                const startStr = fmt(now)
                const endStr = fmt(thirtyMinLater)

                // 查找 start_time 在未来30分钟内、状态为 approved、且未提醒过的活动
                const list = await db.collection('activities')
                    .where({
                        status: 'approved',
                        start_time: _.gte(startStr).and(_.lte(endStr)),
                        reminder_sent: _.neq(true)
                    })
                    .get()

                let sentCount = 0
                for (const activity of list.data) {
                    // 调用 notification 云函数发送提醒
                    try {
                        await cloud.callFunction({
                            name: 'notification',
                            data: {
                                action: 'remindBeforeStart',
                                data: { activity_id: activity._id }
                            }
                        })
                        // 标记已提醒
                        await db.collection('activities').doc(activity._id).update({
                            data: { reminder_sent: true }
                        })
                        sentCount++
                    } catch (e) {
                        console.error(`提醒发送失败: ${activity._id}`, e)
                    }
                }

                return success({ checked: list.data.length, sent: sentCount }, '提醒检查完成')
            }

            case 'testAggregate': {
                // 测试聚合查询是否正常工作
                const testIds = data?.ids || []
                if (testIds.length === 0) return success({ msg: '请传入 ids 数组' })
                try {
                    const $ = db.command.aggregate
                    const aggRes = await db.collection('registrations').aggregate()
                        .match({ activity_id: _.in(testIds), status: 'confirmed' })
                        .group({ _id: '$activity_id', count: $.sum(1) })
                        .end()
                    return success({
                        resultField: aggRes.list ? 'list' : 'data',
                        recordCount: aggRes.list ? aggRes.list.length : 0,
                        sample: aggRes.list ? aggRes.list.slice(0, 3) : []
                    }, '聚合查询正常')
                } catch (e) {
                    return error(`聚合查询失败: ${e.message}`, 500)
                }
            }

            default: return error('未知操作', 400)
        }
    } catch (err) {
        console.error('activity error:', err)
        return error(err.message, 500)
    }
}
