// config.js
module.exports = {
    // 云开发环境ID
    cloudEnvId: 'your-cloud-env-id',
    
    // 课程分类
    courseCategories: [
      { id: 'art', name: '艺术类' },
      { id: 'sports', name: '体育类' },
      { id: 'science', name: '科技类' },
      { id: 'language', name: '语言类' },
      { id: 'literature', name: '文学类' },
      { id: 'other', name: '其他' }
    ],
    
    // 学期列表
    semesters: [
      '2023-2024学年第一学期',
      '2023-2024学年第二学期',
      '2024-2025学年第一学期',
      '2024-2025学年第二学期'
    ],
    
    // 每周天数
    weekDays: [
      '星期一',
      '星期二',
      '星期三',
      '星期四',
      '星期五',
      '星期六',
      '星期日'
    ],
    
    // 时间段
    timeSlots: [
      '上午第一节课',
      '上午第二节课',
      '上午第三节课',
      '上午第四节课',
      '下午第一节课',
      '下午第二节课',
      '下午第三节课',
      '下午第四节课',
      '晚上第一节课',
      '晚上第二节课'
    ],
    
    // 评分等级
    ratingLevels: [
      { value: 5, text: '非常满意' },
      { value: 4, text: '满意' },
      { value: 3, text: '一般' },
      { value: 2, text: '不满意' },
      { value: 1, text: '非常不满意' }
    ],
    
    // 消息类型
    messageTypes: [
      { type: 'system', name: '系统消息' },
      { type: 'course', name: '课程通知' },
      { type: 'selection', name: '选课通知' },
      { type: 'comment', name: '评价回复' }
    ]
  }