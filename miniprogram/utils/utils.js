// util.js
const formatTime = date => {
    const year = date.getFullYear()
    const month = date.getMonth() + 1
    const day = date.getDate()
    const hour = date.getHours()
    const minute = date.getMinutes()
    const second = date.getSeconds()
  
    return `${[year, month, day].map(formatNumber).join('/')} ${[hour, minute, second].map(formatNumber).join(':')}`
  }
  
  const formatNumber = n => {
    n = n.toString()
    return n[1] ? n : `0${n}`
  }
  
  // 显示消息提示框
  const showToast = (title, icon = 'none', duration = 2000) => {
    wx.showToast({
      title: title,
      icon: icon,
      duration: duration
    })
  }
  
  // 显示加载框
  const showLoading = (title = '加载中') => {
    wx.showLoading({
      title: title,
      mask: true
    })
  }
  
  // 隐藏加载框
  const hideLoading = () => {
    wx.hideLoading()
  }
  
  // 显示模态框
  const showModal = (title, content, confirmText = '确定', cancelText = '取消') => {
    return new Promise((resolve, reject) => {
      wx.showModal({
        title: title,
        content: content,
        confirmText: confirmText,
        cancelText: cancelText,
        success: res => {
          if (res.confirm) {
            resolve(true)
          } else if (res.cancel) {
            resolve(false)
          }
        },
        fail: err => {
          reject(err)
        }
      })
    })
  }
  
  // 验证手机号
  const validatePhone = (phone) => {
    const reg = /^1[3-9]\d{9}$/
    return reg.test(phone)
  }
  
  // 验证邮箱
  const validateEmail = (email) => {
    const reg = /^[a-zA-Z0-9_-]+@[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+$/
    return reg.test(email)
  }
  
  // 防抖函数
  const debounce = (func, wait) => {
    let timeout
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout)
        func(...args)
      }
      clearTimeout(timeout)
      timeout = setTimeout(later, wait)
    }
  }
  
  // 节流函数
  const throttle = (func, limit) => {
    let inThrottle
    return function executedFunction(...args) {
      if (!inThrottle) {
        func.apply(this, args)
        inThrottle = true
        setTimeout(() => inThrottle = false, limit)
      }
    }
  }
  
  // 深拷贝
  const deepClone = (obj) => {
    if (obj === null || typeof obj !== 'object') {
      return obj
    }
  
    if (obj instanceof Date) {
      return new Date(obj.getTime())
    }
  
    if (obj instanceof Array) {
      return obj.map(item => deepClone(item))
    }
  
    if (typeof obj === 'object') {
      const clonedObj = {}
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          clonedObj[key] = deepClone(obj[key])
        }
      }
      return clonedObj
    }
  }
  
  module.exports = {
    formatTime,
    showToast,
    showLoading,
    hideLoading,
    showModal,
    validatePhone,
    validateEmail,
    debounce,
    throttle,
    deepClone
  }