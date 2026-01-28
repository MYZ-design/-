// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    // 这里可以从数据库中获取学期列表
    // 以下是示例数据，您可以根据实际情况修改
    const semesters = [
      '2023-2024学年第一学期',
      '2023-2024学年第二学期',
      '2024-2025学年第一学期',
      '2024-2025学年第二学期'
    ]
    
    return {
      success: true,
      data: semesters
    }
  } catch (err) {
    console.error('获取学期列表失败', err)
    return {
      success: false,
      error: err.message
    }
  }
}