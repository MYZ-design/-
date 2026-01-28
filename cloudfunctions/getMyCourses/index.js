// 云函数入口文件
const cloud = require('wx-server-sdk')
cloud.init()
// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { studentId } = event
    
    console.log('获取已选课程参数：', { studentId })
    
    if (!studentId) {
      console.error('学生ID不能为空')
      return {
        success: false,
        error: '学生ID不能为空'
      }
    }
    
    const db = cloud.database()
    const selectionsCollection = db.collection('selections')
    const coursesCollection = db.collection('courses')
    
    // 查询学生的选课记录
    console.log('查询学生的选课记录：', { studentId })
    
    // 尝试查询选课记录
    let selectionResult
    try {
      selectionResult = await selectionsCollection
        .where({
          studentId: studentId
        })
        .orderBy('createTime', 'desc')
        .get()
      console.log('选课记录查询成功')
    } catch (err) {
      console.error('选课记录查询失败', err)
      
      // 如果是集合不存在的错误，尝试创建集合
      if (err.errCode === -502005) {
        console.log('selections集合不存在，尝试创建集合')
        
        // 创建selections集合
        try {
          await db.createCollection('selections')
          console.log('selections集合创建成功')
          
          // 再次尝试查询选课记录
          selectionResult = await selectionsCollection
            .where({
              studentId: studentId
            })
            .orderBy('createTime', 'desc')
            .get()
          console.log('选课记录查询成功')
        } catch (createErr) {
          console.error('创建selections集合或查询选课记录失败', createErr)
          return {
            success: false,
            error: '获取已选课程失败，请联系管理员创建数据库集合'
          }
        }
      } else {
        return {
          success: false,
          error: '获取已选课程失败：' + err.message
        }
      }
    }
    
    console.log('选课记录查询结果：', selectionResult)
    const selections = selectionResult.data
    console.log('选课记录数据：', selections)
    
    // 获取课程详情
    const courses = []
    
    for (let selection of selections) {
      console.log('获取课程详情：', { courseId: selection.courseId })
      const courseResult = await coursesCollection
        .doc(selection.courseId)
        .get()
      
      console.log('课程详情查询结果：', courseResult)
      if (courseResult.data) {
        courses.push({
          ...courseResult.data,
          selectionId: selection._id,
          selectionTime: selection.createTime
        })
      }
    }
    
    console.log('已选课程数据：', courses)
    return {
      success: true,
      data: courses
    }
  } catch (err) {
    console.error('获取已选课程失败', err)
    return {
      success: false,
      error: err.message
    }
  }
}