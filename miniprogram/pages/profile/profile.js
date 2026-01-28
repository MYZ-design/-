const app = getApp()

Page({
  data: {
    userInfo: null,
    hasUserInfo: false,
    hasBindAccount: false,
    userRole: 'student',
    currentStudent: null,
    notificationCount: 0,
    loading: false
  },
  
  onLoad: function () {
    // 统一更新用户数据
    this.updateUserData()
    this.getNotificationCount()
  },
  
  onShow: function() {
    // 每次显示页面时更新数据
    this.updateUserData()
    this.getNotificationCount()
  },

  // 统一更新用户数据（核心修复：添加数据验证和默认值）
  updateUserData: function() {
    // 获取全局数据，为空则设为空对象
    let currentStudent = app.globalData.currentStudent || {}
    
    // 数据验证：为空时设置友好的默认值，避免显示乱码
    if (currentStudent) {
      currentStudent.name = currentStudent.name || '未设置'
      currentStudent.studentId = currentStudent.studentId || '未设置'
      currentStudent.className = currentStudent.className || '未设置'
    }
    
    this.setData({
      userInfo: app.globalData.userInfo,
      hasUserInfo: app.globalData.userInfo != null,
      hasBindAccount: app.globalData.hasBindAccount,
      userRole: app.globalData.userRole,
      currentStudent: currentStudent
    })
  },
  
  // 获取用户信息
  getUserInfo: function(e) {
    app.globalData.userInfo = e.detail.userInfo
    this.setData({
      userInfo: e.detail.userInfo,
      hasUserInfo: true
    })
  },
  
  // 跳转到账号绑定页
  goToBindAccount: function() {
    wx.navigateTo({
      url: '/pages/bind-account/bind-account'
    })
  },
  
  // 跳转到已选课程页 - 修复版本
  goToMyCourses: function() {
    console.log('点击已选课程')
    
    // 检查是否已绑定账号
    if (!this.data.hasBindAccount) {
      console.log('未绑定账号')
      wx.showToast({
        title: '请先绑定账号',
        icon: 'none',
        duration: 2000
      })
      this.goToBindAccount()
      return
    }
    
    // 检查是否有学生信息
    if (!this.data.currentStudent) {
      console.log('学生信息不存在')
      wx.showToast({
        title: '学生信息不存在',
        icon: 'none',
        duration: 2000
      })
      return
    }
    
    // 使用 switchTab 代替 navigateTo 跳转到 tabbar 页面
    wx.switchTab({
      url: '/pages/my-courses/my-courses',
      success: function() {
        console.log('页面跳转成功')
      },
      fail: function(err) {
        console.error('switchTab 页面跳转失败', err)
        
        // 如果 switchTab 失败，尝试使用 reLaunch
        wx.reLaunch({
          url: '/pages/my-courses/my-courses',
          success: function() {
            console.log('使用 reLaunch 页面跳转成功')
          },
          fail: function(err2) {
            console.error('使用 reLaunch 页面跳转也失败', err2)
            wx.showToast({
              title: '页面跳转失败',
              icon: 'none',
              duration: 2000
            })
          }
        })
      }
    })
  },
  
  // 跳转到消息通知页
  goToNotifications: function() {
    wx.navigateTo({
      url: '/pages/notifications/notifications'
    })
  },
  
  // 跳转到评价页
  goToComments: function() {
    if (!this.data.hasBindAccount) {
      wx.showToast({
        title: '请先绑定账号',
        icon: 'none',
        duration: 2000
      })
      this.goToBindAccount()
      return
    }
    
    wx.navigateTo({
      url: '/pages/comments/comments'
    })
  },
  
  // 跳转到管理员页面
  goToAdmin: function() {
    wx.navigateTo({
      url: '/pages/admin-index/admin-index'
    })
  },
  
  // 获取消息通知数量
  getNotificationCount: function() {
    // 双重验证：避免空指针错误
    if (!this.data.hasBindAccount || !this.data.currentStudent) return
    
    this.setData({ loading: true })
    
    // 修改为使用 getNotifications 云函数，而不是 getNotificationCount
    wx.cloud.callFunction({
      name: 'getNotifications',
      data: {
        studentId: this.data.currentStudent.studentId,
        // 添加参数以获取未读数量
        isRead: false,
        pageSize: 1
      },
      success: res => {
        console.log('获取消息通知数量成功', res)
        this.setData({
          // 如果返回的是列表，使用长度作为数量
          notificationCount: res.result && res.result.data ? res.result.data.length : 0,
          loading: false
        })
      },
      fail: err => {
        console.error('获取消息通知数量失败', err)
        this.setData({ loading: false })
        
        // 添加错误提示
        wx.showToast({
          title: '获取消息通知失败',
          icon: 'none',
          duration: 2000
        })
      }
    })
  },
  
  // 退出登录
  logout: function() {
    wx.showModal({
      title: '确认退出',
      content: '您确定要退出登录吗？',
      success: res => {
        if (res.confirm) {
          // 清除本地存储
          wx.removeStorageSync('userInfo')
          
          // 重置全局数据
          app.globalData.userInfo = null
          app.globalData.hasBindAccount = false
          app.globalData.userRole = 'student'
          app.globalData.currentStudent = null
          
          // 返回首页
          wx.reLaunch({
            url: '/pages/index/index'
          })
        }
      }
    })
  }
})