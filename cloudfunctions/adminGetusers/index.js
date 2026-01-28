// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { role, keyword } = event
    const wxContext = cloud.getWXContext()
    
    const db = cloud.database()
    const usersCollection = db.collection('users')
    
    // 检查用户是否为管理员
    const userResult = await usersCollection
      .where({
        openid: wxContext.OPENID
      })
      .get()
    
    if (userResult.data.length === 0 || userResult.data[0].role !== 'admin') {
      return {
        success: false,
        error: '无权限访问'
      }
    }
    
    // 构建查询条件
    let query = {}
    
    if (role) {
      query.role = role
    }
    
    if (keyword) {
      query.nickName = db.RegExp({
        regexp: keyword,
        options: 'i'
      })
    }
    
    // 查询用户列表
    const result = await usersCollection
      .where(query)
      .orderBy('createTime', 'desc')
      .get()
    
    return {
      success: true,
      data: result.data
    }
  } catch (err) {
    console.error('管理员获取用户列表失败', err)
    return {
      success: false,
      error: err.message
    }
  }
}