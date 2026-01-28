// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { studentId, studentName, className, grade } = event
    const wxContext = cloud.getWXContext()
    
    if (!studentId || !studentName || !className || !grade) {
      return {
        success: false,
        error: '学号、姓名、班级和年级不能为空'
      }
    }
    
    const db = cloud.database()
    const usersCollection = db.collection('users')
    
    // 检查学号是否已被绑定
    const userResult = await usersCollection
      .where({
        studentId: studentId
      })
      .get()
    
    if (userResult.data.length > 0 && userResult.data[0].openid !== wxContext.OPENID) {
      return {
        success: false,
        error: '该学号已被其他账号绑定'
      }
    }
    
    // 更新用户信息
    await usersCollection
      .where({
        openid: wxContext.OPENID
      })
      .update({
        data: {
          studentId: studentId,
          studentName: studentName,
          className: className,
          grade: grade,
          bindTime: new Date()
        }
      })
    
    // 获取更新后的用户信息
    const updatedUserResult = await usersCollection
      .where({
        openid: wxContext.OPENID
      })
      .get()
    
    return {
      success: true,
      data: updatedUserResult.data[0]
    }
  } catch (err) {
    console.error('绑定账号失败', err)
    return {
      success: false,
      error: err.message
    }
  }
}