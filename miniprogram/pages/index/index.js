//index.js
//获取应用实例
const app = getApp()

Page({
  data: {
    userInfo: null,
    hasUserInfo: false,
    canIUse: wx.canIUse('button.open-type.getUserInfo'),
    hasBindAccount: false,
    userRole: 'student'
  },
  
  onLoad: function () {
    if (app.globalData.userInfo) {
      this.setData({
        userInfo: app.globalData.userInfo,
        hasUserInfo: true
      })
    } else if (this.data.canIUse) {
      // 由于 getUserInfo 是网络请求，可能会在 Page.onLoad 之后才返回
      // 所以此处加入 callback 以防止这种情况
      app.userInfoReadyCallback = res => {
        this.setData({
          userInfo: res.userInfo,
          hasUserInfo: true
        })
      }
    } else {
      // 在没有 open-type=getUserInfo 版本的兼容处理
      wx.getUserInfo({
        success: res => {
          app.globalData.userInfo = res.userInfo
          this.setData({
            userInfo: res.userInfo,
            hasUserInfo: true
          })
        }
      })
    }
    
    // 检查账号绑定状态
    this.checkAccountBind()
  },
  
  onShow: function() {
    // 每次显示页面时检查账号绑定状态
    this.checkAccountBind()
  },
  
  // 检查账号绑定状态
  checkAccountBind: function() {
    this.setData({
      hasBindAccount: app.globalData.hasBindAccount,
      userRole: app.globalData.userRole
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
  
  // 进入课程列表页
  goToCourses: function() {
    wx.navigateTo({
      url: '/pages/courses/courses'
    })
  },
  
  // 进入我的课程页
  goToMyCourses: function() {
    if (!this.data.hasBindAccount) {
      app.showToast('请先绑定账号')
      this.goToBindAccount()
      return
    }
    
    wx.navigateTo({
      url: '/pages/my-courses/my-courses'
    })
  },
  
  // 进入个人中心页
  goToProfile: function() {
    wx.navigateTo({
      url: '/pages/profile/profile'
    })
  },
  
  // 进入账号绑定页
  goToBindAccount: function() {
    wx.navigateTo({
      url: '/pages/bind-account/bind-account'
    })
  },
  
  // 进入管理员页面
  goToAdmin: function() {
    wx.navigateTo({
      url: '/pages/admin-index/admin-index'
    })
  }
})