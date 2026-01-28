// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { userId, userData } = event
    const wxContext = cloud.getWXContext()
    
    if (!userId || !userData) {
      return {
        success: false,
        error: '用户ID和用户数据不能为空'
      }
    }
    
    const db = cloud.database()
    const usersCollection = db.collection('users')
    
    // 检查用户是否为管理员
    const adminResult = await usersCollection
      .where({
        openid: wxContext.OPENID
      })
      .get()
    
    if (adminResult.data.length === 0 || adminResult.data[0].role !== 'admin') {
      return {
        success: false,
        error: '无权限访问'
      }
    }
    
    // 更新用户信息
    await usersCollection
      .doc(userId)
      .update({
        data: {
          ...userData,
          updateTime: new Date()
        }
      })
    
    // 获取更新后的用户信息
    const updatedUserResult = await usersCollection
      .doc(userId)
      .get()
    
    return {
      success: true,
      data: updatedUserResult.data
    }
  } catch (err) {
    console.error('管理员更新用户信息失败', err)
    return {
      success: false,
      error: err.message
    }
  }
}