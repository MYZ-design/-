// cloudfunctions/login/index.js
const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  
  try {
    // 检查用户是否已存在
    const userResult = await db.collection('users')
      .where({
        openid: wxContext.OPENID
      })
      .get()
    
    let userData = null
    
    if (userResult.data.length > 0) {
      // 用户已存在，更新最后登录时间
      userData = userResult.data[0]
      await db.collection('users')
        .doc(userData._id)
        .update({
          data: {
            lastLoginTime: new Date()
          }
        })
    } else {
      // 用户不存在，创建新用户
      const newUser = {
        openid: wxContext.OPENID,
        unionid: wxContext.UNIONID,
        nickName: event.userInfo.nickName,
        avatarUrl: event.userInfo.avatarUrl,
        role: 'student', // 默认角色为学生
        createTime: new Date(),
        lastLoginTime: new Date()
      }
      
      const addResult = await db.collection('users').add({
        data: newUser
      })
      
      userData = {
        _id: addResult._id,
        ...newUser
      }
    }
    
    return {
      success: true,
      data: {
        userInfo: userData,
        openid: wxContext.OPENID,
        unionid: wxContext.UNIONID
      }
    }
  } catch (err) {
    console.error('登录失败', err)
    return {
      success: false,
      error: err.message
    }
  }
}