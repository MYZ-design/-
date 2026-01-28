// admin-settings.js
const app = getApp()

Page({
  data: {
    settings: {
      semester: '',
      selectionStartDate: '',
      selectionEndDate: '',
      maxCoursesPerStudent: 3,
      notificationEnabled: true,
      commentEnabled: true
    },
    semesters: [
      '2023-2024学年第一学期',
      '2023-2024学年第二学期',
      '2024-2025学年第一学期',
      '2024-2025学年第二学期'
    ],
    loading: true
  },
  
  onLoad: function () {
    // 检查用户权限
    if (app.globalData.userRole !== 'admin') {
      app.showToast('您没有管理员权限')
      wx.navigateBack()
      return
    }
    
    this.getSettings()
  },
  
  // 获取系统设置
  getSettings: function() {
    app.showLoading()
    
    wx.cloud.callFunction({
      name: 'getSystemSettings',
      success: res => {
        app.hideLoading()
        console.log('获取系统设置成功', res)
        
        this.setData({
          settings: res.result.data,
          loading: false
        })
      },
      fail: err => {
        app.hideLoading()
        console.error('获取系统设置失败', err)
        app.showToast('获取系统设置失败')
      }
    })
  },
  
  // 输入设置信息
  inputSettingInfo: function(e) {
    const field = e.currentTarget.dataset.field
    const value = e.detail.value
    
    this.setData({
      [`settings.${field}`]: value
    })
  },
  
  // 切换开关设置
  toggleSwitch: function(e) {
    const field = e.currentTarget.dataset.field
    const value = e.detail.value
    
    this.setData({
      [`settings.${field}`]: value
    })
  },
  
  // 选择日期
  selectDate: function(e) {
    const field = e.currentTarget.dataset.field
    
    wx.showDatePicker({
      start: '2023-01-01',
      end: '2025-12-31',
      success: res => {
        this.setData({
          [`settings.${field}`]: res.date
        })
      }
    })
  },
  
  // 保存系统设置
  saveSettings: function() {
    const settings = this.data.settings
    
    if (!settings.semester) {
      app.showToast('请选择当前学期')
      return
    }
    
    if (!settings.selectionStartDate) {
      app.showToast('请选择选课开始日期')
      return
    }
    
    if (!settings.selectionEndDate) {
      app.showToast('请选择选课结束日期')
      return
    }
    
    if (new Date(settings.selectionStartDate) > new Date(settings.selectionEndDate)) {
      app.showToast('选课开始日期不能晚于结束日期')
      return
    }
    
    if (!settings.maxCoursesPerStudent || settings.maxCoursesPerStudent <= 0) {
      app.showToast('请输入正确的最大选课数')
      return
    }
    
    app.showLoading()
    
    wx.cloud.callFunction({
      name: 'updateSystemSettings',
      data: settings,
      success: res => {
        app.hideLoading()
        console.log('保存系统设置成功', res)
        
        app.showToast('保存系统设置成功', 'success')
      },
      fail: err => {
        app.hideLoading()
        console.error('保存系统设置失败', err)
        app.showToast('保存系统设置失败，请稍后重试')
      }
    })
  }
})