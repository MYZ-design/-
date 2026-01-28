// 云函数入口文件
const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { courseId, studentId } = event
    
    if (!courseId || !studentId) {
      return {
        success: false,
        error: '课程ID和学生ID不能为空'
      }
    }
    
    // 查询是否已选该课程
    const selectionResult = await db.collection('selections')
      .where({
        courseId: courseId,
        studentId: studentId
      })
      .get()
    
    return {
      success: true,
      data: selectionResult.data.length > 0
    }
  } catch (err) {
    console.error('检查选课状态失败', err)
    return {
      success: false,
      error: err.message
    }
  }
}
