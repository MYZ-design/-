// chart-component.js
Component({
    properties: {
      type: {
        type: String,
        value: 'bar'
      },
      data: {
        type: Array,
        value: []
      },
      labels: {
        type: Array,
        value: []
      },
      title: {
        type: String,
        value: ''
      },
      width: {
        type: Number,
        value: 600
      },
      height: {
        type: Number,
        value: 400
      }
    },
    
    data: {
      canvasWidth: 600,
      canvasHeight: 400
    },
    
    attached: function() {
      // 设置画布尺寸
      this.setCanvasSize()
      
      // 绘制图表
      this.drawChart()
    },
    
    methods: {
      // 设置画布尺寸
      setCanvasSize: function() {
        this.setData({
          canvasWidth: this.properties.width,
          canvasHeight: this.properties.height
        })
      },
      
      // 绘制图表
      drawChart: function() {
        const ctx = wx.createCanvasContext('chartCanvas', this)
        const data = this.properties.data
        const labels = this.properties.labels
        const width = this.data.canvasWidth
        const height = this.data.canvasHeight
        
        if (data.length === 0 || labels.length === 0) {
          return
        }
        
        // 清空画布
        ctx.clearRect(0, 0, width, height)
        
        // 绘制标题
        if (this.properties.title) {
          ctx.setFontSize(16)
          ctx.setFillStyle('#333')
          ctx.setTextAlign('center')
          ctx.fillText(this.properties.title, width / 2, 30)
        }
        
        // 计算最大值
        const maxValue = Math.max(...data)
        
        // 计算柱状图宽度和间距
        const barWidth = (width - 100) / (data.length * 2)
        const barSpacing = barWidth
        
        // 绘制坐标轴
        ctx.beginPath()
        ctx.moveTo(50, 50)
        ctx.lineTo(50, height - 50)
        ctx.lineTo(width - 50, height - 50)
        ctx.setStrokeStyle('#ccc')
        ctx.stroke()
        
        // 绘制网格线
        ctx.beginPath()
        for (let i = 1; i <= 4; i++) {
          const y = height - 50 - (i * (height - 100) / 5)
          ctx.moveTo(50, y)
          ctx.lineTo(width - 50, y)
        }
        ctx.setStrokeStyle('#eee')
        ctx.stroke()
        
        // 绘制柱状图
        for (let i = 0; i < data.length; i++) {
          const value = data[i]
          const x = 50 + barSpacing + (i * (barWidth + barSpacing * 2))
          const barHeight = (value / maxValue) * (height - 100)
          const y = height - 50 - barHeight
          
          // 绘制柱子
          ctx.beginPath()
          ctx.rect(x, y, barWidth, barHeight)
          ctx.setFillStyle('#3cc51f')
          ctx.fill()
          
          // 绘制数值
          ctx.setFontSize(12)
          ctx.setFillStyle('#666')
          ctx.setTextAlign('center')
          ctx.fillText(value, x + barWidth / 2, y - 10)
          
          // 绘制标签
          ctx.setFontSize(12)
          ctx.setFillStyle('#666')
          ctx.setTextAlign('center')
          ctx.fillText(labels[i], x + barWidth / 2, height - 30)
        }
        
        ctx.draw()
      }
    }
  })