// 云函数入口文件 - 用户模块
const cloud = require('wx-server-sdk')

cloud.init({
    env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

// JWT 简单实现（云开发不需要复杂 JWT，直接用 openid）
const crypto = require('crypto')

/**
 * 生成 Token
 */
function generateToken(openid) {
    return crypto.createHash('md5').update(openid + Date.now()).digest('hex')
}

/**
 * 统一返回格式
 */
function success(data, message = '操作成功') {
    return {
        code: 0,
        message,
        data
    }
}

function error(message = '操作失败', code = -1) {
    return {
        code,
        message,
        data: null
    }
}

exports.main = async (event, context) => {
    const { action, data } = event
    const { OPENID } = cloud.getWXContext()

    try {
        switch (action) {
            // ========== 登录 ==========
            case 'login': {
                // 查询或创建用户
                let user = await db.collection('users').where({
                    openid: OPENID
                }).get()

                if (user.data.length === 0) {
                    // 新用户，创建记录
                    const newUser = {
                        openid: OPENID,
                        nickName: data.nickName || '微信用户',
                        avatarUrl: data.avatarUrl || '',
                        phone: '',
                        is_admin: false,
                        created_at: db.serverDate(),
                        updated_at: db.serverDate()
                    }

                    const result = await db.collection('users').add({
                        data: newUser
                    })

                    user = await db.collection('users').doc(result._id).get()
                } else {
                    // 更新登录时间
                    await db.collection('users').doc(user.data[0]._id).update({
                        data: {
                            updated_at: db.serverDate()
                        }
                    })
                }

                const userInfo = user.data[0] || user.data

                return success({
                    token: generateToken(OPENID),
                    userInfo: {
                        id: userInfo._id,
                        nickName: userInfo.nickName,
                        avatarUrl: userInfo.avatarUrl,
                        phone: userInfo.phone,
                        is_admin: userInfo.is_admin
                    }
                })
            }

            // ========== 获取用户信息 ==========
            case 'getProfile': {
                const user = await db.collection('users').where({
                    openid: OPENID
                }).get()

                if (user.data.length === 0) {
                    return error('用户不存在', 404)
                }

                const userInfo = user.data[0]

                // 统计用户数据
                const characters = await db.collection('characters').where({
                    user_id: userInfo._id
                }).count()

                const joinedActivities = await db.collection('registrations').where({
                    user_id: userInfo._id
                }).count()

                const createdActivities = await db.collection('activities').where({
                    creator_id: userInfo._id
                }).count()

                return success({
                    id: userInfo._id,
                    nickName: userInfo.nickName,
                    avatarUrl: userInfo.avatarUrl,
                    phone: userInfo.phone,
                    is_admin: userInfo.is_admin,
                    stats: {
                        characters: characters.total,
                        joined: joinedActivities.total,
                        created: createdActivities.total
                    }
                })
            }

            // ========== 更新用户信息 ==========
            case 'updateProfile': {
                const user = await db.collection('users').where({
                    openid: OPENID
                }).get()

                if (user.data.length === 0) {
                    return error('用户不存在', 404)
                }

                const updateData = {
                    updated_at: db.serverDate()
                }

                if (data.nickName) updateData.nickName = data.nickName
                if (data.avatarUrl) updateData.avatarUrl = data.avatarUrl
                if (data.phone) updateData.phone = data.phone

                await db.collection('users').doc(user.data[0]._id).update({
                    data: updateData
                })

                return success(null, '更新成功')
            }

            // ========== 获取未读消息数 ==========
            case 'getUnreadCount': {
                const user = await db.collection('users').where({
                    openid: OPENID
                }).get()

                if (user.data.length === 0) {
                    return success({ unreadCount: 0 })
                }

                const unread = await db.collection('notifications').where({
                    user_id: user.data[0]._id,
                    is_read: false
                }).count()

                return success({ unreadCount: unread.total })
            }

            default:
                return error('未知操作', 400)
        }
    } catch (err) {
        console.error('云函数执行错误:', err)
        return error(err.message || '服务器内部错误', 500)
    }
}
