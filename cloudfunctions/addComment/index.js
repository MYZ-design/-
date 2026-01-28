// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { courseId, studentId, content, rating } = event
    
    if (!courseId || !studentId || !content) {
      return {
        success: false,
        error: '课程ID、学生ID和评价内容不能为空'
      }
    }
    
    const db = cloud.database()
    const commentsCollection = db.collection('comments')
    const selectionsCollection = db.collection('selections')
    
    // 检查学生是否已选该课程
    const selectionResult = await selectionsCollection
      .where({
        courseId: courseId,
        studentId: studentId
      })
      .get()
    
    if (selectionResult.data.length === 0) {
      return {
        success: false,
        error: '您尚未选择该课程，无法评价'
      }
    }
    
    // 检查是否已评价该课程
    const commentResult = await commentsCollection
      .where({
        courseId: courseId,
        studentId: studentId
      })
      .get()
    
    if (commentResult.data.length > 0) {
      return {
        success: false,
        error: '您已评价过该课程'
      }
    }
    
    // 获取学生信息
    const userResult = await db.collection('users')
      .where({
        studentId: studentId
      })
      .get()
    
    const studentName = userResult.data.length > 0 ? userResult.data[0].nickName : '匿名用户'
    
    // 创建评价记录
    const comment = {
      courseId: courseId,
      studentId: studentId,
      studentName: studentName,
      content: content,
      rating: rating || 0,
      createTime: new Date()
    }
    
    await commentsCollection.add({
      data: comment
    })
    
    // 更新课程评分
    const courseCommentsResult = await commentsCollection
      .where({
        courseId: courseId
      })
      .get()
    
    const courseComments = courseCommentsResult.data
    let totalRating = 0
    
    courseComments.forEach(comment => {
      totalRating += comment.rating
    })
    
    const averageRating = courseComments.length > 0 ? totalRating / courseComments.length : 0
    
    await db.collection('courses')
      .doc(courseId)
      .update({
        data: {
          rating: averageRating,
          commentCount: courseComments.length
        }
      })
    
    return {
      success: true,
      data: comment
    }
  } catch (err) {
    console.error('添加评价失败', err)
    return {
      success: false,
      error: err.message
    }
  }
}