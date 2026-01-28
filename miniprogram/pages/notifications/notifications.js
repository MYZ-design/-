const app = getApp()

Page({
  data: {
    notifications: [],
    loading: true,
    hasReadIds: []
  },
  
  onLoad: function () {
    this.getNotifications()
  },
  
  // 获取消息通知列表
  getNotifications: function() {
    // 使用 wx.showLoading 代替 app.showLoading
    wx.showLoading({
      title: '加载中...'
    })
    
    if (!app.globalData.hasBindAccount || !app.globalData.currentStudent) {
      wx.hideLoading()
      this.setData({
        loading: false
      })
      return
    }
    
    wx.cloud.callFunction({
      name: 'getNotifications',
      data: {
        studentId: app.globalData.currentStudent.studentId
      },
      success: res => {
        wx.hideLoading()
        console.log('获取消息通知列表成功', res)
        
        // 添加数据检查，确保 res.result.data 存在
        const notifications = res.result && res.result.data ? res.result.data : []
        
        this.setData({
          notifications: notifications,
          loading: false
        })
        
        // 只有当有通知时才标记已读
        if (notifications.length > 0) {
          this.markAsRead()
        }
      },
      fail: err => {
        wx.hideLoading()
        console.error('获取消息通知列表失败', err)
        
        // 使用 wx.showToast 代替 app.showToast
        wx.showToast({
          title: '获取消息通知列表失败',
          icon: 'none',
          duration: 2000
        })
        
        // 设置空数据状态
        this.setData({
          notifications: [],
          loading: false
        })
      }
    })
  },
  
  // 标记消息为已读
  markAsRead: function() {
    // 确保 notifications 存在且是数组
    const notifications = this.data.notifications || []
    
    // 过滤未读消息
    const unreadIds = notifications
      .filter(notification => notification && !notification.read)
      .map(notification => notification._id)
    
    if (unreadIds.length === 0) return
    
    wx.cloud.callFunction({
      name: 'markNotificationsAsRead',
      data: {
        notificationIds: unreadIds,
        studentId: app.globalData.currentStudent.studentId
      },
      success: res => {
        console.log('标记消息为已读成功', res)
        
        // 更新本地数据
        const updatedNotifications = notifications.map(notification => {
          if (notification && unreadIds.includes(notification._id)) {
            return {
              ...notification,
              read: true
            }
          }
          return notification
        })
        
        this.setData({
          notifications: updatedNotifications
        })
      },
      fail: err => {
        console.error('标记消息为已读失败', err)
        
        wx.showToast({
          title: '标记消息为已读失败',
          icon: 'none',
          duration: 2000
        })
      }
    })
  },
  
  // 查看消息详情
  viewNotificationDetail: function(e) {
    const notificationId = e.currentTarget.dataset.id
    const notifications = this.data.notifications || []
    const notification = notifications.find(n => n && n._id === notificationId)
    
    if (!notification) {
      wx.showToast({
        title: '消息不存在',
        icon: 'none',
        duration: 2000
      })
      return
    }
    
    wx.showModal({
      title: notification.title,
      content: notification.content,
      showCancel: false,
      confirmText: '知道了'
    })
  },
  
  // 删除消息
  deleteNotification: function(e) {
    const notificationId = e.currentTarget.dataset.id
    
    wx.showModal({
      title: '确认删除',
      content: '您确定要删除这条消息吗？',
      success: res => {
        if (res.confirm) {
          this.doDeleteNotification(notificationId)
        }
      }
    })
  },
  
  // 执行删除消息操作
  doDeleteNotification: function(notificationId) {
    wx.showLoading({
      title: '删除中...'
    })
    
    if (!app.globalData.currentStudent) {
      wx.hideLoading()
      wx.showToast({
        title: '请先登录',
        icon: 'none',
        duration: 2000
      })
      return
    }
    
    wx.cloud.callFunction({
      name: 'deleteNotification',
      data: {
        notificationId: notificationId,
        studentId: app.globalData.currentStudent.studentId
      },
      success: res => {
        wx.hideLoading()
        console.log('删除消息成功', res)
        
        // 更新本地数据
        const notifications = this.data.notifications || []
        const updatedNotifications = notifications.filter(
          notification => notification && notification._id !== notificationId
        )
        
        this.setData({
          notifications: updatedNotifications
        })
        
        wx.showToast({
          title: '删除消息成功',
          icon: 'success',
          duration: 2000
        })
      },
      fail: err => {
        wx.hideLoading()
        console.error('删除消息失败', err)
        wx.showToast({
          title: '删除消息失败，请稍后重试',
          icon: 'none',
          duration: 2000
        })
      }
    })
  },
  
  // 清空所有消息
  clearAllNotifications: function() {
    const notifications = this.data.notifications || []
    
    if (notifications.length === 0) {
      wx.showToast({
        title: '没有消息可删除',
        icon: 'none',
        duration: 2000
      })
      return
    }
    
    wx.showModal({
      title: '确认清空',
      content: '您确定要清空所有消息吗？',
      success: res => {
        if (res.confirm) {
          this.doClearAllNotifications()
        }
      }
    })
  },
  
  // 执行清空所有消息操作
  doClearAllNotifications: function() {
    wx.showLoading({
      title: '清空消息中...'
    })
    
    if (!app.globalData.currentStudent) {
      wx.hideLoading()
      wx.showToast({
        title: '请先登录',
        icon: 'none',
        duration: 2000
      })
      return
    }
    
    wx.cloud.callFunction({
      name: 'clearAllNotifications',
      data: {
        studentId: app.globalData.currentStudent.studentId
      },
      success: res => {
        wx.hideLoading()
        console.log('清空所有消息成功', res)
        
        this.setData({
          notifications: []
        })
        
        wx.showToast({
          title: '清空所有消息成功',
          icon: 'success',
          duration: 2000
        })
      },
      fail: err => {
        wx.hideLoading()
        console.error('清空所有消息失败', err)
        wx.showToast({
          title: '清空所有消息失败，请稍后重试',
          icon: 'none',
          duration: 2000
        })
      }
    })
  }
})