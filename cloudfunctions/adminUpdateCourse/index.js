// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { courseId, courseData } = event
    const wxContext = cloud.getWXContext()
    
    if (!courseId || !courseData) {
      return {
        success: false,
        error: '课程ID和课程数据不能为空'
      }
    }
    
    const db = cloud.database()
    const usersCollection = db.collection('users')
    const coursesCollection = db.collection('courses')
    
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
    
    // 更新课程信息
    await coursesCollection
      .doc(courseId)
      .update({
        data: {
          ...courseData,
          updateTime: new Date()
        }
      })
    
    // 获取更新后的课程信息
    const updatedCourseResult = await coursesCollection
      .doc(courseId)
      .get()
    
    return {
      success: true,
      data: updatedCourseResult.data
    }
  } catch (err) {
    console.error('管理员更新课程失败', err)
    return {
      success: false,
      error: err.message
    }
  }
}