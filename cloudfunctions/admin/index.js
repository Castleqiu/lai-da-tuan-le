const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

function success(data, msg = 'ok') { return { code: 0, message: msg, data } }
function error(msg, code = -1) { return { code, message: msg, data: null } }

exports.main = async (event, context) => {
    const { action, data } = event
    const { OPENID } = cloud.getWXContext()

    const userRes = await db.collection('users').where({ openid: OPENID }).get()
    if (userRes.data.length === 0 || !userRes.data[0].is_admin) {
        return error('no permission', 403)
    }

    try {
        switch (action) {
            case 'dashboard': {
                const users = await db.collection('users').count()
                const activities = await db.collection('activities').count()
                const pendingActs = await db.collection('activities').where({ status: 'pending' }).count()
                const today = new Date()
                today.setHours(0, 0, 0, 0)
                const todayRegs = await db.collection('registrations').where({
                    created_at: _.gte(today)
                }).count()
                const recentPending = await db.collection('activities')
                    .where({ status: 'pending' })
                    .orderBy('created_at', 'desc')
                    .limit(5).get()
                return success({
                    stats: {
                        totalUsers: users.total,
                        totalActivities: activities.total,
                        pendingActivities: pendingActs.total,
                        todayRegistrations: todayRegs.total
                    },
                    recentPending: recentPending.data.map(item => ({ ...item, id: item._id }))
                })
            }

            case 'activityList': {
                const { status, page = 1, limit = 20 } = data || {}
                let where = {}
                if (status) where.status = status
                const count = await db.collection('activities').where(where).count()
                const list = await db.collection('activities').where(where)
                    .orderBy('created_at', 'desc')
                    .skip((page - 1) * limit).limit(limit).get()
                const ids = list.data.map(i => i._id)
                let countMap = {}
                if (ids.length > 0) {
                    try {
                        const regsCountRes = await db.collection('registrations')
                            .where({ activity_id: _.in(ids), status: 'confirmed' })
                            .get()
                        for (const reg of regsCountRes.data) {
                            countMap[reg.activity_id] = (countMap[reg.activity_id] || 0) + 1
                        }
                    } catch (e) {
                        console.error('reg count failed', e)
                    }
                }
                const activities = list.data.map(item => {
                    const joinedCount = (countMap[item._id] || 0) + 1
                    const presetCount = item.squad_requirements && item.squad_requirements.length > 0
                        ? item.squad_requirements.filter(s => s && (s.class || s.specialization)).length
                        : (item.requirements ? item.requirements.reduce((sum, r) => sum + (r.count || 0), 0) : 0)
                    const arrangedCount = (item.squad_assignments || []).length
                    return { ...item, id: item._id, joined_count: joinedCount, arranged_count: arrangedCount, preset_count: presetCount }
                })
                return success({ list: activities, total: count.total })
            }

            case 'approveActivity': {
                const activity = await db.collection('activities').doc(data.id).get()
                if (!activity.data) return error('not found', 404)
                await db.collection('activities').doc(data.id).update({
                    data: { status: 'approved', updated_at: db.serverDate() }
                })
                const doc = activity.data || {}
                const actTitle = (typeof doc.title === 'string' && doc.title.trim()) || (typeof doc.name === 'string' && doc.name.trim()) || 'activity'
                await db.collection('notifications').add({
                    data: {
                        user_id: doc.creator_id,
                        type: 'activity_approved',
                        title: 'activity approved',
                        content: actTitle + ' approved',
                        related_id: data.id,
                        is_read: false,
                        created_at: db.serverDate()
                    }
                })
                return success(null, 'approved')
            }

            case 'rejectActivity': {
                const activity = await db.collection('activities').doc(data.id).get()
                if (!activity.data) return error('not found', 404)
                await db.collection('activities').doc(data.id).update({
                    data: { status: 'rejected', updated_at: db.serverDate() }
                })
                const doc2 = activity.data || {}
                const actTitle2 = (typeof doc2.title === 'string' && doc2.title.trim()) || (typeof doc2.name === 'string' && doc2.name.trim()) || 'activity'
                await db.collection('notifications').add({
                    data: {
                        user_id: doc2.creator_id,
                        type: 'activity_rejected',
                        title: 'activity rejected',
                        content: actTitle2 + ' rejected',
                        related_id: data.id,
                        is_read: false,
                        created_at: db.serverDate()
                    }
                })
                return success(null, 'rejected')
            }

            case 'cancelApproval': {
                const activity = await db.collection('activities').doc(data.id).get()
                if (!activity.data) return error('not found', 404)
                await db.collection('activities').doc(data.id).update({
                    data: { status: 'pending', updated_at: db.serverDate() }
                })
                return success(null, 'set back to pending')
            }

            case 'deleteActivity': {
                const activity = await db.collection('activities').doc(data.id).get()
                if (!activity.data) return error('not found', 404)
                await db.collection('activities').doc(data.id).remove()
                await db.collection('registrations').where({ activity_id: data.id }).remove()
                await db.collection('notifications').where({ related_id: data.id }).remove()
                return success(null, 'deleted')
            }

            case 'setWeight': {
                const activity = await db.collection('activities').doc(data.id).get()
                if (!activity.data) return error('not found', 404)
                await db.collection('activities').doc(data.id).update({
                    data: { weight: data.weight, updated_at: db.serverDate() }
                })
                return success(null, 'weight updated')
            }

            case 'clearAllData': {
                const collections = ['activities', 'registrations', 'characters', 'notifications']
                const results = {}
                for (const coll of collections) {
                    try {
                        let totalRemoved = 0
                        while (true) {
                            const batch = await db.collection(coll).limit(100).get()
                            if (batch.data.length === 0) break
                            const removePromises = batch.data.map(doc => db.collection(coll).doc(doc._id).remove())
                            await Promise.all(removePromises)
                            totalRemoved += batch.data.length
                            if (batch.data.length < 100) break
                        }
                        results[coll] = { success: true, removed: totalRemoved }
                    } catch (e) {
                        results[coll] = { success: false, error: e.message }
                    }
                }
                return success(results, 'all data cleared')
            }

            default: return error('unknown action: ' + (action || 'empty'), 400)
        }
    } catch (err) {
        console.error('admin error:', err)
        return error(err.message, 500)
    }
}
