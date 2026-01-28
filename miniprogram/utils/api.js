// api.js
const util = require('./util.js')

// 云函数调用封装
const callCloudFunction = (name, data = {}) => {
  util.showLoading()
  
  return new Promise((resolve, reject) => {
    wx.cloud.callFunction({
      name: name,
      data: data,
      success: res => {
        util.hideLoading()
        resolve(res.result)
      },
      fail: err => {
        util.hideLoading()
        console.error(`调用云函数 ${name} 失败`, err)
        util.showToast('操作失败，请稍后重试')
        reject(err)
      }
    })
  })
}

// 用户登录
const login = () => {
  return callCloudFunction('login')
}

// 获取课程列表
const getCourses = (params = {}) => {
  return callCloudFunction('getCourses', params)
}

// 获取课程详情
const getCourseDetail = (courseId) => {
  return callCloudFunction('getCourseDetail', { courseId: courseId })
}

// 选课操作
const selectCourse = (courseId, studentId) => {
  return callCloudFunction('selectCourse', { 
    courseId: courseId, 
    studentId: studentId 
  })
}

// 取消选课
const cancelSelectCourse = (courseId, studentId) => {
  return callCloudFunction('cancelSelectCourse', { 
    courseId: courseId, 
    studentId: studentId 
  })
}

// 获取已选课程
const getMyCourses = (studentId) => {
  return callCloudFunction('getMyCourses', { studentId: studentId })
}

// 检查课程是否已选
const checkCourseSelected = (courseId, studentId) => {
  return callCloudFunction('checkCourseSelected', { 
    courseId: courseId, 
    studentId: studentId 
  })
}

// 添加评价
const addComment = (courseId, studentId, content, rating) => {
  return callCloudFunction('addComment', { 
    courseId: courseId, 
    studentId: studentId,
    content: content,
    rating: rating
  })
}

// 获取评价列表
const getComments = (courseId) => {
  return callCloudFunction('getComments', { courseId: courseId })
}

// 获取消息通知
const getNotifications = (studentId) => {
  return callCloudFunction('getNotifications', { studentId: studentId })
}

// 绑定账号
const bindAccount = (studentId, name, className, grade) => {
  return callCloudFunction('bindAccount', { 
    studentId: studentId,
    name: name,
    className: className,
    grade: grade
  })
}

// 管理员获取课程列表
const adminGetCourses = () => {
  return callCloudFunction('adminGetCourses')
}

// 管理员添加课程
const adminAddCourse = (course) => {
  return callCloudFunction('adminAddCourse', course)
}

// 管理员更新课程
const adminUpdateCourse = (courseId, course) => {
  return callCloudFunction('adminUpdateCourse', { 
    courseId: courseId,
    course: course
  })
}

// 管理员删除课程
const adminDeleteCourse = (courseId) => {
  return callCloudFunction('adminDeleteCourse', { courseId: courseId })
}

// 管理员获取统计数据
const adminGetData = () => {
  return callCloudFunction('adminGetData')
}

// 管理员获取用户列表
const adminGetUsers = () => {
  return callCloudFunction('adminGetUsers')
}

// 管理员更新用户信息
const adminUpdateUser = (userId, userInfo) => {
  return callCloudFunction('adminUpdateUser', { 
    userId: userId,
    userInfo: userInfo
  })
}

module.exports = {
  login,
  getCourses,
  getCourseDetail,
  selectCourse,
  cancelSelectCourse,
  getMyCourses,
  checkCourseSelected,
  addComment,
  getComments,
  getNotifications,
  bindAccount,
  adminGetCourses,
  adminAddCourse,
  adminUpdateCourse,
  adminDeleteCourse,
  adminGetData,
  adminGetUsers,
  adminUpdateUser
}