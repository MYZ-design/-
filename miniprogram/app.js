//app.js
App({
    onLaunch: function () {
      // 初始化云开发环境
      wx.cloud.init({
        env: 'xuanke-5g4ez05g6fa895e8',
        traceUser: true,
      })
      
      // 获取用户信息
      wx.getSetting({
        success: res => {
          if (res.authSetting['scope.userInfo']) {
            // 已经授权，可以直接调用 getUserInfo 获取头像昵称，不会弹框
            wx.getUserInfo({
              success: res => {
                // 可以将 res 发送给后台解码出 unionId
                this.globalData.userInfo = res.userInfo
  
                // 由于 getUserInfo 是网络请求，可能会在 Page.onLoad 之后才返回
                // 所以此处加入 callback 以防止这种情况
                if (this.userInfoReadyCallback) {
                  this.userInfoReadyCallback(res)
                }
              }
            })
          }
        }
      })
      
      // 检查用户是否已经绑定账号
      this.checkAccountBind()
    },
    
    globalData: {
      userInfo: null,
      hasBindAccount: false,
      userRole: 'student', // student, teacher, admin
      currentStudent: null
    },
    
    // 检查账号绑定状态
    checkAccountBind: function() {
      const db = wx.cloud.database()
      const userInfo = wx.getStorageSync('userInfo')
      
      if (userInfo && userInfo.openid) {
        db.collection('user_bind').where({
          openid: userInfo.openid
        }).get().then(res => {
          if (res.data.length > 0) {
            this.globalData.hasBindAccount = true
            this.globalData.userRole = res.data[0].role
            this.globalData.currentStudent = res.data[0].studentInfo
          }
        })
      }
    },
    
    // 显示提示消息
    showToast: function(title, icon = 'none', duration = 2000) {
      wx.showToast({
        title: title,
        icon: icon,
        duration: duration
      })
    },
    
    // 显示加载提示
    showLoading: function(title = '加载中') {
      wx.showLoading({
        title: title,
        mask: true
      })
    },
    
    // 隐藏加载提示
    hideLoading: function() {
      wx.hideLoading()
    }
  })