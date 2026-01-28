// admin-users.js
const app = getApp()

Page({
  data: {
    users: [],
    loading: true,
    showAddUser: false,
    newUser: {
      name: '',
      studentId: '',
      className: '',
      grade: '',
      role: 'student'
    },
    grades: ['一年级', '二年级', '三年级', '四年级', '五年级', '六年级'],
    roles: [
      { value: 'student', name: '学生' },
      { value: 'teacher', name: '教师' },
      { value: 'admin', name: '管理员' }
    ]
  },
  
  onLoad: function () {
    // 检查用户权限
    if (app.globalData.userRole !== 'admin') {
      app.showToast('您没有管理员权限')
      wx.navigateBack()
      return
    }
    
    this.getUsers()
  },
  
  // 获取用户列表
  getUsers: function() {
    app.showLoading()
    
    wx.cloud.callFunction({
      name: 'adminGetUsers',
      success: res => {
        app.hideLoading()
        console.log('获取用户列表成功', res)
        
        this.setData({
          users: res.result.data,
          loading: false
        })
      },
      fail: err => {
        app.hideLoading()
        console.error('获取用户列表失败', err)
        app.showToast('获取用户列表失败')
      }
    })
  },
  
  // 显示添加用户表单
  showAddUserForm: function() {
    this.setData({
      showAddUser: true
    })
  },
  
  // 隐藏添加用户表单
  hideAddUserForm: function() {
    this.setData({
      showAddUser: false,
      newUser: {
        name: '',
        studentId: '',
        className: '',
        grade: '',
        role: 'student'
      }
    })
  },
  
  // 输入用户信息
  inputUserInfo: function(e) {
    const field = e.currentTarget.dataset.field
    const value = e.detail.value
    
    this.setData({
      [`newUser.${field}`]: value
    })
  },
  
  // 添加用户
  addUser: function() {
    const user = this.data.newUser
    
    if (!user.name) {
      app.showToast('请输入姓名')
      return
    }
    
    if (!user.studentId) {
      app.showToast('请输入学号')
      return
    }
    
    if (!user.className) {
      app.showToast('请输入班级')
      return
    }
    
    if (!user.grade) {
      app.showToast('请选择年级')
      return
    }
    
    app.showLoading()
    
    wx.cloud.callFunction({
      name: 'adminAddUser',
      data: user,
      success: res => {
        app.hideLoading()
        console.log('添加用户成功', res)
        
        // 隐藏表单
        this.hideAddUserForm()
        
        // 重新获取用户列表
        this.getUsers()
        
        app.showToast('添加用户成功', 'success')
      },
      fail: err => {
        app.hideLoading()
        console.error('添加用户失败', err)
        app.showToast('添加用户失败，请稍后重试')
      }
    })
  },
  
  // 编辑用户
  editUser: function(e) {
    const userId = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/admin-users/edit-user?id=${userId}`
    })
  },
  
  // 删除用户
  deleteUser: function(e) {
    const userId = e.currentTarget.dataset.id
    const userName = e.currentTarget.dataset.name
    
    wx.showModal({
      title: '确认删除',
      content: `您确定要删除用户【${userName}】吗？`,
      success: res => {
        if (res.confirm) {
          this.doDeleteUser(userId)
        }
      }
    })
  },
  
  // 执行删除用户操作
  doDeleteUser: function(userId) {
    app.showLoading()
    
    wx.cloud.callFunction({
      name: 'adminDeleteUser',
      data: {
        userId: userId
      },
      success: res => {
        app.hideLoading()
        console.log('删除用户成功', res)
        
        // 重新获取用户列表
        this.getUsers()
        
        app.showToast('删除用户成功', 'success')
      },
      fail: err => {
        app.hideLoading()
        console.error('删除用户失败', err)
        app.showToast('删除用户失败，请稍后重试')
      }
    })
  }
})