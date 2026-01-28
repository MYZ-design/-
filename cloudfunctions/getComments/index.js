// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init()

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
    
    const db = cloud.database()
    const commentsCollection = db.collection('comments')
    
    // 查询课程评价
    const result = await commentsCollection
      .where({
        courseId: courseId
      })
      .orderBy('createTime', 'desc')
      .get()
    
    return {
      success: true,
      data: result.data
    }
  } catch (err) {
    console.error('获取评价列表失败', err)
    return {
      success: false,
      error: err.message
    }
  }
}