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
            case 'list': {
                if (!userId) return error('未登录', 401)
                const res = await db.collection('characters').where({ user_id: userId }).get()
                return success(res.data.map(item => ({
                    id: item._id,
                    name: item.name || '',
                    server: item.server || '',
                    faction: item.faction || 'alliance',
                    class_name: item.class_name || item.class || '',
                    talent_name: item.talent_name || item.spec || '',
                    item_level: item.item_level || '',
                    is_default: item.is_default || false
                })))
            }

            case 'getById': {
                const char = await db.collection('characters').doc(data.id).get()
                if (!char.data) return error('角色不存在', 404)
                if (char.data.user_id !== userId) return error('无权限', 403)
                return success({
                    id: char.data._id,
                    name: char.data.name || '',
                    server: char.data.server || '',
                    faction: char.data.faction || 'alliance',
                    class_name: char.data.class_name || char.data.class || '',
                    talent_name: char.data.talent_name || char.data.spec || '',
                    item_level: char.data.item_level || '',
                    is_default: char.data.is_default || false
                })
            }

            case 'create': {
                if (!userId) return error('未登录', 401)
                const count = await db.collection('characters').where({ user_id: userId }).count()
                if (count.total >= 10) return error('最多创建10个角色', 400)
                if (data.is_default) {
                    await db.collection('characters').where({ user_id: userId }).update({
                        data: { is_default: false }
                    })
                }
                const res = await db.collection('characters').add({
                    data: {
                        ...data,
                        user_id: userId,
                        created_at: db.serverDate(),
                        updated_at: db.serverDate()
                    }
                })
                return success({ id: res._id }, '创建成功')
            }

            case 'update': {
                if (!userId) return error('未登录', 401)
                const char = await db.collection('characters').doc(data.id).get()
                if (!char.data) return error('角色不存在', 404)
                if (char.data.user_id !== userId) return error('无权限', 403)
                if (data.is_default) {
                    await db.collection('characters').where({ user_id: userId }).update({
                        data: { is_default: false }
                    })
                }
                const updateData = { ...data, updated_at: db.serverDate() }
                delete updateData.id
                await db.collection('characters').doc(data.id).update({ data: updateData })
                return success(null, '更新成功')
            }

            case 'delete': {
                if (!userId) return error('未登录', 401)
                const char = await db.collection('characters').doc(data.id).get()
                if (!char.data) return error('角色不存在', 404)
                if (char.data.user_id !== userId) return error('无权限', 403)
                await db.collection('characters').doc(data.id).remove()
                return success(null, '删除成功')
            }

            case 'setDefault': {
                if (!userId) return error('未登录', 401)
                const char = await db.collection('characters').doc(data.id).get()
                if (!char.data) return error('角色不存在', 404)
                if (char.data.user_id !== userId) return error('无权限', 403)
                await db.collection('characters').where({ user_id: userId }).update({
                    data: { is_default: false }
                })
                await db.collection('characters').doc(data.id).update({
                    data: { is_default: true }
                })
                return success(null, '设置成功')
            }

            default: return error('未知操作', 400)
        }
    } catch (err) {
        console.error('character error:', err)
        return error(err.message, 500)
    }
}
