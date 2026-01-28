// bind-account.js
const app = getApp()

Page({
  data: {
    studentId: '',
    name: '',
    className: '',
    grade: '',
    loading: false
  },
  
  onLoad: function () {
    // 如果已经绑定账号，直接返回上一页
    if (app.globalData.hasBindAccount) {
      wx.navigateBack()
    }
  },
  
  // 输入学号
  inputStudentId: function(e) {
    this.setData({
      studentId: e.detail.value
    })
  },
  
  // 输入姓名
  inputName: function(e) {
    this.setData({
      name: e.detail.value
    })
  },
  
  // 输入班级
  inputClassName: function(e) {
    this.setData({
      className: e.detail.value
    })
  },
  
  // 输入年级
  inputGrade: function(e) {
    this.setData({
      grade: e.detail.value
    })
  },
  
  // 绑定账号
  bindAccount: function() {
    const { studentId, name, className, grade } = this.data
    
    if (!studentId) {
      app.showToast('请输入学号')
      return
    }
    
    if (!name) {
      app.showToast('请输入姓名')
      return
    }
    
    if (!className) {
      app.showToast('请输入班级')
      return
    }
    
    if (!grade) {
      app.showToast('请输入年级')
      return
    }
    
    this.setData({
      loading: true
    })
    
    // 获取用户openid
    wx.cloud.callFunction({
      name: 'login',
      success: res => {
        const openid = res.result.openid
        
        // 绑定账号
        wx.cloud.callFunction({
          name: 'bindAccount',
          data: {
            openid: openid,
            studentId: studentId,
            name: name,
            className: className,
            grade: grade,
            role: 'student'
          },
          success: res => {
            this.setData({
              loading: false
            })
            
            console.log('绑定账号成功', res)
            
            // 更新全局数据
            app.globalData.hasBindAccount = true
            app.globalData.userRole = 'student'
            app.globalData.currentStudent = {
              studentId: studentId,
              name: name,
              className: className,
              grade: grade
            }
            
            app.showToast('绑定账号成功', 'success')
            
            // 返回上一页
            setTimeout(() => {
              wx.navigateBack()
            }, 1500)
          },
          fail: err => {
            this.setData({
              loading: false
            })
            
            console.error('绑定账号失败', err)
            app.showToast('绑定账号失败，请稍后重试')
          }
        })
      },
      fail: err => {
        this.setData({
          loading: false
        })
        
        console.error('获取openid失败', err)
        app.showToast('获取用户信息失败，请稍后重试')
      }
    })
  }
})