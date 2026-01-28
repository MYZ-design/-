// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { status } = event
    const wxContext = cloud.getWXContext()
    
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
    
    // 构建查询条件
    let query = {}
    
    if (status) {
      query.status = status
    }
    
    // 查询课程列表
    const result = await coursesCollection
      .where(query)
      .orderBy('createTime', 'desc')
      .get()
    
    // 获取选课人数统计
    const courses = result.data
    
    for (let course of courses) {
      const selectionResult = await db.collection('selections')
        .where({
          courseId: course._id
        })
        .count()
      
      course.selectedCount = selectionResult.total
    }
    
    return {
      success: true,
      data: courses
    }
  } catch (err) {
    console.error('管理员获取课程列表失败', err)
    return {
      success: false,
      error: err.message
    }
  }
}