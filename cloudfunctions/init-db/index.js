const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
    try {
        await db.createCollection('users').catch(() => { })
        await db.createCollection('activities').catch(() => { })
        await db.createCollection('characters').catch(() => { })
        await db.createCollection('registrations').catch(() => { })
        await db.createCollection('notifications').catch(() => { })
        await db.createCollection('admin_logs').catch(() => { })
        return { code: 0, message: '初始化成功' }
    } catch (err) {
        return { code: -1, message: err.message }
    }
}
