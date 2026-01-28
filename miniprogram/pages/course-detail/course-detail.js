// course-detail.js
const app = getApp()
Page({
  data: {
    courseId: '',
    course: null,
    loading: true,
    hasSelected: false,
    selectedCount: 0,
    maxCount: 0,
    canSelect: true,
    selectTip: '立即选课',
    userRole: 'student'
  },
  
  onLoad: function (options) {
    this.setData({
      courseId: options.id,
      userRole: app.globalData.userRole
    })
    
    this.getCourseDetail()
    this.checkSelectedStatus()
  },
  
  // 获取课程详情
  getCourseDetail: function() {
    if (app.showLoading) {
      app.showLoading()
    }
    
    wx.cloud.callFunction({
      name: 'getCourseDetail',
      data: {
        courseId: this.data.courseId
      },
      success: res => {
        if (app.hideLoading) {
          app.hideLoading()
        }
        console.log('获取课程详情成功', res)
        
        // 改进数据处理逻辑
        let course = null
        if (res.result && res.result.data) {
          // 如果有data字段，使用data字段
          course = res.result.data
        } else if (res.result) {
          // 否则直接使用result
          course = res.result
        }
        
        if (course) {
          console.log('课程数据详情：', course) // 添加调试日志
          
          // 为缺失的字段设置默认值
          course = {
            name: course.name || course.courseName || '未命名课程',
            teacher: course.teacher || '未设置',
            time: course.time || '未设置',
            location: course.location || '未设置',
            categoryName: course.category || course.categoryName || '未分类',
            description: course.description || '暂无课程介绍',
            selectedCount: course.selectedCount || 0,
            maxStudents: course.maxStudents || course.maxCount || 40,
            ...course
          }
          
          this.setData({
            course: course,
            loading: false,
            selectedCount: course.selectedCount || 0,
            maxCount: course.maxStudents || course.maxCount || 40
          })
          
          // 检查是否可以选课
          this.checkCanSelect()
        } else {
          this.setData({
            course: null,
            loading: false
          })
          app.showToast('获取课程详情失败')
        }
      },
      fail: err => {
        if (app.hideLoading) {
          app.hideLoading()
        }
        console.error('获取课程详情失败', err)
        app.showToast('获取课程详情失败')
      }
    })
  },
  
  // 检查选课状态
  checkSelectedStatus: function() {
    if (!app.globalData.hasBindAccount || !app.globalData.currentStudent) {
      this.setData({
        hasSelected: false
      })
      return
    }
    
    wx.cloud.callFunction({
      name: 'checkCourseSelected',
      data: {
        courseId: this.data.courseId,
        studentId: app.globalData.currentStudent.studentId
      },
      success: res => {
        console.log('检查选课状态成功', res)
        if (res.result && res.result.success) {
          this.setData({
            hasSelected: res.result.data
          })
        }
      },
      fail: err => {
        console.error('检查选课状态失败', err)
      }
    })
  },
  
  // 检查是否可以选课
  checkCanSelect: function() {
    const { selectedCount, maxCount } = this.data
    console.log('检查是否可以选课：', {
      selectedCount,
      maxCount,
      hasBindAccount: app.globalData.hasBindAccount,
      currentStudent: app.globalData.currentStudent
    })
    
    // 检查课程是否已满
    if (selectedCount >= maxCount && maxCount > 0) {
      console.log('课程已满，无法选课')
      this.setData({
        canSelect: false,
        selectTip: '课程已满，无法选课'
      })
      return
    }
    
    // 检查用户是否已绑定账号
    if (!app.globalData.hasBindAccount) {
      console.log('用户未绑定账号，无法选课')
      this.setData({
        canSelect: false,
        selectTip: '请先绑定账号'
      })
      return
    }
    
    // 检查是否有当前学生信息
    if (!app.globalData.currentStudent) {
      console.log('没有当前学生信息，无法选课')
      this.setData({
        canSelect: false,
        selectTip: '请先选择学生'
      })
      return
    }
    
    this.setData({
      canSelect: true,
      selectTip: '立即选课'
    })
    console.log('可以选课')
  },
  
  // 选课
  selectCourse: function() {
    if (!this.data.canSelect) {
      app.showToast('无法选课，请检查课程状态或账号绑定情况')
      return
    }
    
    if (this.data.hasSelected) {
      app.showToast('您已经选过该课程')
      return
    }
    
    wx.showModal({
      title: '确认选课',
      content: `您确定要选择《${this.data.course.name}》课程吗？`,
      success: res => {
        if (res.confirm) {
          this.doSelectCourse()
        }
      }
    })
  },
  
  // 执行选课操作
  doSelectCourse: function() {
    if (!app.globalData.hasBindAccount || !app.globalData.currentStudent) {
      app.showToast('请先绑定账号')
      return
    }
    
    if (app.showLoading) {
      app.showLoading()
    }
    
    wx.cloud.callFunction({
      name: 'selectCourse',
      data: {
        courseId: this.data.courseId,
        studentId: app.globalData.currentStudent.studentId,
        studentName: app.globalData.currentStudent.name,
        className: app.globalData.currentStudent.className
      },
      success: res => {
        if (app.hideLoading) {
          app.hideLoading()
        }
        console.log('选课成功', res)
        console.log('res.result:', res.result)
        console.log('res.result.success:', res.result && res.result.success)
        
        // 改进判断逻辑，直接使用res.result
        if (res.result) {
          this.setData({
            hasSelected: true,
            selectedCount: this.data.selectedCount + 1
          })
          
          app.showToast('选课成功', 'success')
          
          // 返回上一页
          setTimeout(() => {
            wx.navigateBack()
          }, 1500)
        } else {
          app.showToast('选课失败，请稍后重试')
        }
      },
      fail: err => {
        if (app.hideLoading) {
          app.hideLoading()
        }
        console.error('选课失败', err)
        app.showToast('选课失败，请稍后重试')
      }
    })
  },
  
  // 取消选课
  cancelSelect: function() {
    if (!this.data.hasSelected) {
      app.showToast('您还没有选过该课程')
      return
    }
    
    wx.showModal({
      title: '确认取消',
      content: `您确定要取消《${this.data.course.name}》课程的选课吗？`,
      success: res => {
        if (res.confirm) {
          this.doCancelSelect()
        }
      }
    })
  },
  
  // 执行取消选课操作
  doCancelSelect: function() {
    if (!app.globalData.hasBindAccount || !app.globalData.currentStudent) {
      app.showToast('请先绑定账号')
      return
    }
    
    if (app.showLoading) {
      app.showLoading()
    }
    
    wx.cloud.callFunction({
      name: 'cancelSelectCourse',
      data: {
        courseId: this.data.courseId,
        studentId: app.globalData.currentStudent.studentId
      },
      success: res => {
        if (app.hideLoading) {
          app.hideLoading()
        }
        console.log('取消选课成功', res)
        
        if (res.result && res.result.success) {
          this.setData({
            hasSelected: false,
            selectedCount: this.data.selectedCount - 1
          })
          
          app.showToast('取消选课成功', 'success')
        } else {
          app.showToast('取消选课失败，请稍后重试')
        }
      },
      fail: err => {
        if (app.hideLoading) {
          app.hideLoading()
        }
        console.error('取消选课失败', err)
        app.showToast('取消选课失败，请稍后重试')
      }
    })
  },
  
  // 跳转到评价页面
  goToComments: function() {
    wx.navigateTo({
      url: `/pages/comments/comments?courseId=${this.data.courseId}`
    })
  },
  
  // 分享课程
  onShareAppMessage: function() {
    return {
      title: this.data.course.name,
      path: `/pages/course-detail/course-detail?id=${this.data.courseId}`
    }
  }
})