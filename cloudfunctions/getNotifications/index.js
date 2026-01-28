// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { studentId } = event
    
    if (!studentId) {
      return {
        success: false,
        error: '学生ID不能为空'
      }
    }
    
    const db = cloud.database()
    const notificationsCollection = db.collection('notifications')
    
    // 查询学生的消息通知
    const result = await notificationsCollection
      .where({
        studentId: studentId
      })
      .orderBy('createTime', 'desc')
      .get()
    
    return {
      success: true,
      data: result.data
    }
  } catch (err) {
    console.error('获取消息通知失败', err)
    return {
      success: false,
      error: err.message
    }
  }
}