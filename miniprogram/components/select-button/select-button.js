// select-button.js
Component({
    properties: {
      courseId: {
        type: String,
        value: ''
      },
      selected: {
        type: Boolean,
        value: false
      },
      disabled: {
        type: Boolean,
        value: false
      }
    },
    
    data: {
      loading: false
    },
    
    methods: {
      // 选课操作
      selectCourse: function() {
        if (this.data.disabled || this.data.loading) {
          return
        }
        
        this.setData({
          loading: true
        })
        
        this.triggerEvent('select', {
          courseId: this.properties.courseId
        })
      },
      
      // 取消选课
      cancelSelect: function() {
        if (this.data.loading) {
          return
        }
        
        this.setData({
          loading: true
        })
        
        this.triggerEvent('cancel', {
          courseId: this.properties.courseId
        })
      },
      
      // 完成操作
      completeOperation: function() {
        this.setData({
          loading: false
        })
      }
    }
  })