// admin-index.js
const app = getApp()

Page({
  data: {
    userInfo: null,
    stats: {
      totalCourses: 0,
      totalStudents: 0,
      totalSelections: 0,
      pendingApprovals: 0
    },
    loading: true
  },
  
  onLoad: function () {
    // 检查用户权限
    if (app.globalData.userRole !== 'admin') {
      app.showToast('您没有管理员权限')
      wx.navigateBack()
      return
    }
    
    this.setData({
      userInfo: app.globalData.userInfo
    })
    
    this.getSystemStats()
  },
  
  // 获取系统统计数据
  getSystemStats: function() {
    app.showLoading()
    
    wx.cloud.callFunction({
      name: 'getSystemStats',
      success: res => {
        app.hideLoading()
        console.log('获取系统统计数据成功', res)
        
        this.setData({
          stats: res.result.data,
          loading: false
        })
      },
      fail: err => {
        app.hideLoading()
        console.error('获取系统统计数据失败', err)
        app.showToast('获取系统统计数据失败')
      }
    })
  },
  
  // 跳转到课程管理页
  goToCourseManagement: function() {
    wx.navigateTo({
      url: '/pages/admin-courses/admin-courses'
    })
  },
  
  // 跳转到数据统计页
  goToDataStatistics: function() {
    wx.navigateTo({
      url: '/pages/admin-data/admin-data'
    })
  },
  
  // 跳转到用户管理页
  goToUserManagement: function() {
    wx.navigateTo({
      url: '/pages/admin-users/admin-users'
    })
  },
  
  // 跳转到系统设置页
  goToSystemSettings: function() {
    wx.navigateTo({
      url: '/pages/admin-settings/admin-settings'
    })
  }
})