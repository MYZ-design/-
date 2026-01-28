// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const wxContext = cloud.getWXContext()
    
    const db = cloud.database()
    const usersCollection = db.collection('users')
    const coursesCollection = db.collection('courses')
    const selectionsCollection = db.collection('selections')
    const commentsCollection = db.collection('comments')
    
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
    
    // 获取统计数据
    const userCountResult = await usersCollection.count()
    const courseCountResult = await coursesCollection.count()
    const selectionCountResult = await selectionsCollection.count()
    const commentCountResult = await commentsCollection.count()
    
    // 获取课程分类统计
    const courseCategoriesResult = await coursesCollection
      .aggregate()
      .group({
        _id: '$category',
        count: db.command.aggregate.sum(1)
      })
      .end()
    
    // 获取选课统计
    const selectionStatsResult = await selectionsCollection
      .aggregate()
      .group({
        _id: '$courseId',
        count: db.command.aggregate.sum(1)
      })
      .lookup({
        from: 'courses',
        localField: '_id',
        foreignField: '_id',
        as: 'course'
      })
      .unwind('$course')
      .project({
        courseName: '$course.name',
        count: 1
      })
      .sort({ count: -1 })
      .limit(10)
      .end()
    
    // 获取用户角色统计
    const userRoleStatsResult = await usersCollection
      .aggregate()
      .group({
        _id: '$role',
        count: db.command.aggregate.sum(1)
      })
      .end()
    
    return {
      success: true,
      data: {
        userCount: userCountResult.total,
        courseCount: courseCountResult.total,
        selectionCount: selectionCountResult.total,
        commentCount: commentCountResult.total,
        courseCategories: courseCategoriesResult.list,
        topCourses: selectionStatsResult.list,
        userRoles: userRoleStatsResult.list
      }
    }
  } catch (err) {
    console.error('管理员获取统计数据失败', err)
    return {
      success: false,
      error: err.message
    }
  }
}