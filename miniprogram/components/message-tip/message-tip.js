// message-tip.js
Component({
    properties: {
      show: {
        type: Boolean,
        value: false
      },
      title: {
        type: String,
        value: ''
      },
      icon: {
        type: String,
        value: 'none'
      },
      duration: {
        type: Number,
        value: 2000
      }
    },
    
    data: {
      visible: false
    },
    
    observers: {
      'show': function(show) {
        if (show) {
          this.showTip()
        } else {
          this.hideTip()
        }
      }
    },
    
    methods: {
      // 显示提示
      showTip: function() {
        this.setData({
          visible: true
        })
        
        // 自动隐藏
        if (this.data.duration > 0) {
          setTimeout(() => {
            this.hideTip()
          }, this.data.duration)
        }
      },
      
      // 隐藏提示
      hideTip: function() {
        this.setData({
          visible: false
        })
        
        // 通知父组件
        this.triggerEvent('hide')
      }
    }
  })