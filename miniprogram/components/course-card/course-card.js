// course-card.js
Component({
    properties: {
      course: {
        type: Object,
        value: {}
      },
      showSelection: {
        type: Boolean,
        value: true
      }
    },
    
    data: {
      selected: false
    },
    
    methods: {
      // 查看课程详情
      viewCourseDetail: function() {
        wx.navigateTo({
          url: `/pages/course-detail/course-detail?id=${this.properties.course._id}`
        })
      },
      
      // 选课操作
      selectCourse: function() {
        this.triggerEvent('select', {
          courseId: this.properties.course._id
        })
      },
      
      // 取消选课
      cancelSelect: function() {
        this.triggerEvent('cancel', {
          courseId: this.properties.course._id
        })
      }
    }
  })