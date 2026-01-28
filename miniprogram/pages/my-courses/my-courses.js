// my-courses.js
const app = getApp()
Page({
  data: {
    courses: [],
    loading: true,
    semester: '2023-2024学年第一学期',
    semesters: []
  },
  
  onLoad: function () {
    if (!app.globalData.hasBindAccount) {
      app.showToast('请先绑定账号')
      wx.navigateTo({
        url: '/pages/bind-account/bind-account'
      })
      return
    }
    
    this.getMyCourses()
    this.getSemesters()
  },
  
  // 获取已选课程
  getMyCourses: function() {
    app.showLoading()
    
    wx.cloud.callFunction({
      name: 'getMyCourses',
      data: {
        studentId: app.globalData.currentStudent.studentId,
        semester: this.data.semester
      },
      success: res => {
        app.hideLoading()
        console.log('获取已选课程成功', res)
        
        // 改进数据处理逻辑
        let courses = []
        if (res.result && res.result.data) {
          // 如果有data字段，使用data字段
          courses = res.result.data
        } else if (res.result) {
          // 否则直接使用result
          courses = res.result
        }
        
        this.setData({
          courses: courses,
          loading: false
        })
      },
      fail: err => {
        app.hideLoading()
        console.error('获取已选课程失败', err)
        app.showToast('获取已选课程失败')
      }
    })
  },
  
  // 获取学期列表
  getSemesters: function() {
    wx.cloud.callFunction({
      name: 'getSemesters',
      success: res => {
        if (res.result && res.result.data) {
          this.setData({
            semesters: res.result.data
          })
        }
      }
    })
  },
  
  // 切换学期
  changeSemester: function(e) {
    this.setData({
      semester: e.detail.value,
      loading: true
    })
    
    this.getMyCourses()
  },
  
  // 取消选课
  cancelSelect: function(e) {
    const courseId = e.currentTarget.dataset.courseId
    
    wx.showModal({
      title: '确认取消',
      content: '您确定要取消该课程的选课吗？',
      success: res => {
        if (res.confirm) {
          this.doCancelSelect(courseId)
        }
      }
    })
  },
  
  // 执行取消选课操作
  doCancelSelect: function(courseId) {
    app.showLoading()
    
    wx.cloud.callFunction({
      name: 'cancelSelectCourse',
      data: {
        courseId: courseId,
        studentId: app.globalData.currentStudent.studentId
      },
      success: res => {
        app.hideLoading()
        
        if (res.result && res.result.success) {
          app.showToast('取消选课成功', 'success')
          this.getMyCourses()
        } else {
          app.showToast('取消选课失败，请稍后重试')
        }
      },
      fail: err => {
        app.hideLoading()
        console.error('取消选课失败', err)
        app.showToast('取消选课失败，请稍后重试')
      }
    })
  },
  
  // 跳转到课程详情
  goToCourseDetail: function(e) {
    const courseId = e.currentTarget.dataset.courseId
    
    wx.navigateTo({
      url: `/pages/course-detail/course-detail?id=${courseId}`
    })
  },
  
  // 跳转到评价页面
  goToComments: function(e) {
    const courseId = e.currentTarget.dataset.courseId
    
    wx.navigateTo({
      url: `/pages/comments/comments?courseId=${courseId}`
    })
  }
})