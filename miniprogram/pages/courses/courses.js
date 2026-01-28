// courses.js
const app = getApp()
Page({
  data: {
    courses: [],
    filteredCourses: [],
    categories: [],
    selectedCategory: 'all',
    searchKeyword: '',
    loading: true,
    hasMore: true,
    page: 1,
    pageSize: 10
  },
  
  onLoad: function () {
    this.getCourses()
    this.getCategories()
  },
  
  // 获取课程列表
  getCourses: function() {
    app.showLoading()
    
    wx.cloud.callFunction({
      name: 'getCourses',
      data: {
        category: this.data.selectedCategory === 'all' ? '' : this.data.selectedCategory,
        keyword: this.data.searchKeyword
      },
      success: res => {
        app.hideLoading()
        console.log('获取课程列表成功', res)
        
        // 检查云函数返回的数据结构
        if (res.result && res.result.success && res.result.data) {
          let courses = res.result.data
          console.log('课程数据：', courses) // 添加调试日志
          this.setData({
            courses: courses,
            filteredCourses: courses, // 直接使用课程数据，不需要分页
            loading: false,
            hasMore: false // 暂时不需要分页
          })
        } else {
          this.setData({
            courses: [],
            filteredCourses: [],
            loading: false,
            hasMore: false
          })
          app.showToast('获取课程列表失败')
        }
      },
      fail: err => {
        app.hideLoading()
        console.error('获取课程列表失败', err)
        app.showToast('获取课程列表失败')
      }
    })
  },
  
  // 获取课程分类
  getCategories: function() {
    wx.cloud.callFunction({
      name: 'getCategories',
      success: res => {
        console.log('获取课程分类成功', res)
        this.setData({
          categories: [{id: 'all', name: '全部'}].concat(res.result.data)
        })
      },
      fail: err => {
        console.error('获取课程分类失败', err)
        app.showToast('获取课程分类失败')
      }
    })
  },
  
  // 选择分类
  selectCategory: function(e) {
    const categoryId = e.currentTarget.dataset.id
    this.setData({
      selectedCategory: categoryId,
      page: 1,
      filteredCourses: []
    }, () => {
      this.getCourses()
    })
  },
  
  // 搜索课程
  searchCourses: function(e) {
    this.setData({
      searchKeyword: e.detail.value,
      page: 1,
      filteredCourses: []
    }, () => {
      this.getCourses()
    })
  },
  
  // 清空搜索
  clearSearch: function() {
    this.setData({
      searchKeyword: '',
      page: 1,
      filteredCourses: []
    }, () => {
      this.getCourses()
    })
  },
  
  // 加载更多
  loadMore: function() {
    if (!this.data.hasMore || this.data.loading) return
    
    this.setData({
      page: this.data.page + 1
    }, () => {
      this.getCourses()
    })
  },
  
  // 处理选课事件
  handleCourseSelect: function(e) {
    const courseId = e.detail.courseId
    console.log('选择课程：', courseId)
    
    // 调用选课云函数
    wx.cloud.callFunction({
      name: 'selectCourse',
      data: {
        courseId: courseId
      },
      success: res => {
        console.log('选课成功', res)
        app.showToast('选课成功')
        // 刷新课程列表
        this.getCourses()
      },
      fail: err => {
        console.error('选课失败', err)
        app.showToast('选课失败')
      }
    })
  },
  
  // 跳转到课程详情页
  goToCourseDetail: function(e) {
    const courseId = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/course-detail/course-detail?id=${courseId}`
    })
  }
})