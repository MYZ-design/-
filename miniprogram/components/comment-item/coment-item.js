// comment-item.js
Component({
    properties: {
      comment: {
        type: Object,
        value: {}
      }
    },
    
    data: {
      stars: []
    },
    
    attached: function() {
      // 生成星星数组
      this.setStars()
    },
    
    methods: {
      // 生成星星数组
      setStars: function() {
        const rating = this.properties.comment.rating || 0
        const stars = []
        
        for (let i = 1; i <= 5; i++) {
          stars.push(i <= rating)
        }
        
        this.setData({
          stars: stars
        })
      }
    }
  })