const app = getApp()

Page({
  data: {
    courseId: '',
    courseName: '',
    comments: [],
    newComment: '',
    rating: 5,
    loading: true,
    hasSelected: false
  },
  
  onLoad: function (options) {
    // 添加 courseId 检查
    if (!options.courseId) {
      wx.showToast({
        title: '课程ID不存在',
        icon: 'none',
        duration: 2000
      })
      // 返回上一页
      setTimeout(() => {
        wx.navigateBack()
      }, 2000)
      return
    }
    
    this.setData({
      courseId: options.courseId
    })
    
    if (!app.globalData.hasBindAccount || !app.globalData.currentStudent) {
      wx.showToast({
        title: '请先绑定账号',
        icon: 'none',
        duration: 2000
      })
      wx.navigateTo({
        url: '/pages/bind-account/bind-account'
      })
      return
    }
    
    this.getCourseInfo()
    this.getComments()
    this.checkSelectedStatus()
  },
  
  // 获取课程信息 - 使用已有的 getCourses 云函数
  getCourseInfo: function() {
    if (!this.data.courseId) return
    
    wx.showLoading({
      title: '加载课程信息...'
    })
    
    // 使用已有的 getCourses 云函数
    wx.cloud.callFunction({
      name: 'getCourses',
      data: {
        // 如果 getCourses 支持 courseId 参数，可以直接查询
        // 否则查询所有课程，然后在客户端筛选
        courseId: this.data.courseId
      },
      success: res => {
        wx.hideLoading()
        console.log('获取课程信息成功', res)
        
        // 添加数据检查
        let courseName = '未知课程'
        
        if (res.result && res.result.data) {
          let courses = res.result.data
          
          // 如果返回的是单个课程
          if (courses._id) {
            courseName = courses.name || '未知课程'
          } 
          // 如果返回的是课程列表，找到匹配的课程
          else if (Array.isArray(courses)) {
            const course = courses.find(c => c._id === this.data.courseId)
            if (course) {
              courseName = course.name || '未知课程'
            }
          }
        }
        
        this.setData({
          courseName: courseName
        })
      },
      fail: err => {
        wx.hideLoading()
        console.error('获取课程信息失败', err)
        wx.showToast({
          title: '获取课程信息失败',
          icon: 'none',
          duration: 2000
        })
        
        // 设置默认课程名称
        this.setData({
          courseName: '未知课程'
        })
      }
    })
  },
  
  // 获取评价列表 - 使用已有的 getComments 云函数
  getComments: function() {
    if (!this.data.courseId) return
    
    wx.showLoading({
      title: '加载评价列表...'
    })
    
    wx.cloud.callFunction({
      name: 'getComments',
      data: {
        courseId: this.data.courseId
      },
      success: res => {
        wx.hideLoading()
        console.log('获取评价列表成功', res)
        
        // 添加数据检查
        const comments = res.result && res.result.data ? res.result.data : []
        
        this.setData({
          comments: comments,
          loading: false
        })
      },
      fail: err => {
        wx.hideLoading()
        console.error('获取评价列表失败', err)
        wx.showToast({
          title: '获取评价列表失败',
          icon: 'none',
          duration: 2000
        })
        
        // 设置空数据状态
        this.setData({
          comments: [],
          loading: false
        })
      }
    })
  },
  
  // 检查是否已选该课程 - 使用已有的 getMyCourses 云函数
  checkSelectedStatus: function() {
    if (!this.data.courseId || !app.globalData.currentStudent) return
    
    wx.showLoading({
      title: '检查选课状态...'
    })
    
    // 使用已有的 getMyCourses 云函数
    wx.cloud.callFunction({
      name: 'getMyCourses',
      data: {
        studentId: app.globalData.currentStudent.studentId
      },
      success: res => {
        wx.hideLoading()
        console.log('检查选课状态成功', res)
        
        // 添加数据检查
        let hasSelected = false
        
        if (res.result && res.result.data) {
          const myCourses = res.result.data
          
          // 检查是否已选该课程
          hasSelected = myCourses.some(course => course._id === this.data.courseId)
        }
        
        this.setData({
          hasSelected: hasSelected
        })
      },
      fail: err => {
        wx.hideLoading()
        console.error('检查选课状态失败', err)
        wx.showToast({
          title: '检查选课状态失败',
          icon: 'none',
          duration: 2000
        })
        
        // 默认设置为未选
        this.setData({
          hasSelected: false
        })
      }
    })
  },
  
  // 输入评价内容
  inputComment: function(e) {
    this.setData({
      newComment: e.detail.value || ''
    })
  },
  
  // 选择评分
  selectRating: function(e) {
    const rating = e.currentTarget.dataset.rating
    if (rating) {
      this.setData({
        rating: rating
      })
    }
  },
  
  // 提交评价 - 使用已有的 addComment 云函数
  submitComment: function() {
    if (!this.data.hasSelected) {
      wx.showToast({
        title: '只有已选课程才能评价',
        icon: 'none',
        duration: 2000
      })
      return
    }
    
    if (!this.data.newComment.trim()) {
      wx.showToast({
        title: '请输入评价内容',
        icon: 'none',
        duration: 2000
      })
      return
    }
    
    if (!this.data.courseId || !app.globalData.currentStudent) {
      wx.showToast({
        title: '参数错误',
        icon: 'none',
        duration: 2000
      })
      return
    }
    
    wx.showLoading({
      title: '提交评价中...'
    })
    
    wx.cloud.callFunction({
      name: 'addComment',
      data: {
        courseId: this.data.courseId,
        courseName: this.data.courseName,
        studentId: app.globalData.currentStudent.studentId,
        userName: app.globalData.currentStudent.name,
        content: this.data.newComment,
        rating: this.data.rating
      },
      success: res => {
        wx.hideLoading()
        console.log('提交评价成功', res)
        
        // 清空输入框
        this.setData({
          newComment: '',
          rating: 5
        })
        
        // 重新获取评价列表
        this.getComments()
        
        wx.showToast({
          title: '评价提交成功',
          icon: 'success',
          duration: 2000
        })
      },
      fail: err => {
        wx.hideLoading()
        console.error('提交评价失败', err)
        wx.showToast({
          title: '评价提交失败，请稍后重试',
          icon: 'none',
          duration: 2000
        })
      }
    })
  }
})