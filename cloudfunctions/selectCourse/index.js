// 云函数入口文件
const cloud = require('wx-server-sdk')
cloud.init()
// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { courseId, studentId, studentName, className } = event
    
    console.log('选课参数：', { courseId, studentId, studentName, className })
    
    if (!courseId || !studentId) {
      console.error('课程ID和学生ID不能为空')
      return {
        success: false,
        error: '课程ID和学生ID不能为空'
      }
    }
    
    const db = cloud.database()
    const coursesCollection = db.collection('courses')
    const selectionsCollection = db.collection('selections')
    
    // 检查课程是否存在
    console.log('检查课程是否存在：', { courseId })
    const courseResult = await coursesCollection
      .doc(courseId)
      .get()
    
    console.log('课程查询结果：', courseResult)
    if (!courseResult.data) {
      console.error('课程不存在：', { courseId })
      return {
        success: false,
        error: '课程不存在'
      }
    }
    
    const course = courseResult.data
    console.log('课程数据：', course)
    
    // 检查是否已选该课程
    console.log('检查是否已选该课程：', { courseId, studentId })
    
    // 尝试查询选课记录
    let selectionResult
    try {
      selectionResult = await selectionsCollection
        .where({
          courseId: courseId,
          studentId: studentId
        })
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
              courseId: courseId,
              studentId: studentId
            })
            .get()
          console.log('选课记录查询成功')
        } catch (createErr) {
          console.error('创建selections集合或查询选课记录失败', createErr)
          return {
            success: false,
            error: '选课失败，请联系管理员创建数据库集合'
          }
        }
      } else {
        return {
          success: false,
          error: '选课失败：' + err.message
        }
      }
    }
    
    console.log('选课记录查询结果：', selectionResult)
    if (selectionResult.data.length > 0) {
      console.error('您已选择该课程：', { courseId, studentId })
      return {
        success: false,
        error: '您已选择该课程'
      }
    }
    
    // 检查课程是否已满员
    console.log('检查课程是否已满员：', { courseId })
    const countResult = await selectionsCollection
      .where({
        courseId: courseId
      })
      .count()
    
    console.log('选课人数查询结果：', countResult)
    if (countResult.total >= course.maxCount) {
      console.error('课程已满员：', { courseId, currentCount: countResult.total, maxCount: course.maxCount })
      return {
        success: false,
        error: '课程已满员'
      }
    }
    
    // 检查学生选课数量是否超过限制
    console.log('检查学生选课数量是否超过限制：', { studentId })
    const studentCountResult = await selectionsCollection
      .where({
        studentId: studentId
      })
      .count()
    
    console.log('学生选课数量查询结果：', studentCountResult)
    
    // 获取系统设置中的最大选课数
    console.log('获取系统设置中的最大选课数')
    
    // 尝试获取系统设置
    let settingsResult
    try {
      settingsResult = await db.collection('settings')
        .doc('systemSettings')
        .get()
      console.log('系统设置查询成功')
    } catch (err) {
      console.error('系统设置查询失败', err)
      
      // 如果是文档不存在的错误，尝试创建系统设置文档
      if (err.errCode === -502001) {
        console.log('systemSettings文档不存在，尝试创建文档')
        
        // 创建系统设置文档
        try {
          await db.collection('settings').add({
            data: {
              _id: 'systemSettings',
              maxCoursesPerStudent: 3,
              notificationEnabled: true
            }
          })
          console.log('systemSettings文档创建成功')
          
          // 再次尝试获取系统设置
          settingsResult = await db.collection('settings')
            .doc('systemSettings')
            .get()
          console.log('系统设置查询成功')
        } catch (createErr) {
          console.error('创建systemSettings文档或查询系统设置失败', createErr)
          return {
            success: false,
            error: '选课失败，请联系管理员创建系统设置'
          }
        }
      } else {
        return {
          success: false,
          error: '选课失败：' + err.message
        }
      }
    }
    
    console.log('系统设置查询结果：', settingsResult)
    const maxCoursesPerStudent = settingsResult.data?.maxCoursesPerStudent || 3
    
    if (studentCountResult.total >= maxCoursesPerStudent) {
      console.error('您已达到最大选课数：', { studentId, currentCount: studentCountResult.total, maxCount: maxCoursesPerStudent })
      return {
        success: false,
        error: `您已达到最大选课数（${maxCoursesPerStudent}门）`
      }
    }
    
    // 创建选课记录
    const selection = {
      courseId: courseId,
      studentId: studentId,
      courseName: course.name,
      studentName: studentName || '',
      className: className || '',
      createTime: new Date()
    }
    
    console.log('创建选课记录：', selection)
    
    // 尝试创建选课记录
    try {
      await selectionsCollection.add({
        data: selection
      })
      console.log('选课记录创建成功')
    } catch (err) {
      console.error('选课记录创建失败', err)
      
      // 如果是集合不存在的错误，尝试创建集合
      if (err.errCode === -502005) {
        console.log('selections集合不存在，尝试创建集合')
        
        // 创建selections集合
        try {
          await db.createCollection('selections')
          console.log('selections集合创建成功')
          
          // 再次尝试创建选课记录
          await selectionsCollection.add({
            data: selection
          })
          console.log('选课记录创建成功')
        } catch (createErr) {
          console.error('创建selections集合或选课记录失败', createErr)
          return {
            success: false,
            error: '选课失败，请联系管理员创建数据库集合'
          }
        }
      } else {
        return {
          success: false,
          error: '选课失败：' + err.message
        }
      }
    }
    
    // 更新课程的已选人数
    console.log('更新课程的已选人数：', { courseId, selectedCount: countResult.total + 1 })
    await coursesCollection.doc(courseId).update({
      data: {
        selectedCount: countResult.total + 1
      }
    })
    
    // 在mycourses集合中添加已选课程
    console.log('在mycourses集合中添加已选课程：', { courseId, studentId })
    
    // 尝试在mycourses集合中添加已选课程
    try {
      await db.collection('mycourses').add({
        data: {
          courseId: courseId,
          studentId: studentId,
          courseName: course.name,
          studentName: studentName || '',
          className: className || '',
          createTime: new Date()
        }
      })
      console.log('mycourses集合中添加已选课程成功')
    } catch (err) {
      console.error('mycourses集合中添加已选课程失败', err)
      
      // 如果是集合不存在的错误，尝试创建集合
      if (err.errCode === -502005) {
        console.log('mycourses集合不存在，尝试创建集合')
        
        // 创建mycourses集合
        try {
          await db.createCollection('mycourses')
          console.log('mycourses集合创建成功')
          
          // 再次尝试在mycourses集合中添加已选课程
          await db.collection('mycourses').add({
            data: {
              courseId: courseId,
              studentId: studentId,
              courseName: course.name,
              studentName: studentName || '',
              className: className || '',
              createTime: new Date()
            }
          })
          console.log('mycourses集合中添加已选课程成功')
        } catch (createErr) {
          console.error('创建mycourses集合或在mycourses集合中添加已选课程失败', createErr)
          // 这里不返回错误，因为选课操作已经成功
        }
      }
    }
    
    // 发送选课成功通知
    if (settingsResult.data?.notificationEnabled) {
      console.log('发送选课成功通知：', { studentId, courseName: course.name })
      
      // 尝试发送选课成功通知
      try {
        await db.collection('notifications').add({
          data: {
            studentId: studentId,
            title: '选课成功',
            content: `您已成功选择《${course.name}》课程`,
            createTime: new Date(),
            read: false
          }
        })
        console.log('选课成功通知发送成功')
      } catch (err) {
        console.error('选课成功通知发送失败', err)
        
        // 如果是集合不存在的错误，尝试创建集合
        if (err.errCode === -502005) {
          console.log('notifications集合不存在，尝试创建集合')
          
          // 创建notifications集合
          try {
            await db.createCollection('notifications')
            console.log('notifications集合创建成功')
            
            // 再次尝试发送选课成功通知
            await db.collection('notifications').add({
              data: {
                studentId: studentId,
                title: '选课成功',
                content: `您已成功选择《${course.name}》课程`,
                createTime: new Date(),
                read: false
              }
            })
            console.log('选课成功通知发送成功')
          } catch (createErr) {
            console.error('创建notifications集合或发送选课成功通知失败', createErr)
            // 这里不返回错误，因为选课操作已经成功
          }
        }
      }
    }
    
    console.log('选课成功：', selection)
    return {
      success: true,
      data: selection
    }
  } catch (err) {
    console.error('选课失败', err)
    return {
      success: false,
      error: err.message
    }
  }
}