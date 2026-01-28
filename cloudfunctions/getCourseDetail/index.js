// 云函数入口文件
const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { courseId } = event
    
    if (!courseId) {
      return {
        success: false,
        error: '课程ID不能为空'
      }
    }
    
    // 查询课程详情
    const courseResult = await db.collection('courses')
      .doc(courseId)
      .get()
    
    if (!courseResult.data) {
      return {
        success: false,
        error: '课程不存在'
      }
    }
    
    const course = courseResult.data
    
    // 获取选课人数统计
    const selectionResult = await db.collection('selections')
      .where({
        courseId: courseId
      })
      .count()
    
    course.selectedCount = selectionResult.total
    
    return {
      success: true,
      data: course
    }
  } catch (err) {
    console.error('获取课程详情失败', err)
    return {
      success: false,
      error: err.message
    }
  }
}
