// 云函数入口文件
const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    // 获取前端传递的筛选参数
    const { semester, category, searchKeyword } = event
    
    // 构建查询条件
    let query = db.collection('courses')
    
    // 如果传了学期，按学期筛选
    if (semester) {
      query = query.where({ semester: semester })
    }
    
    // 如果传了分类，按分类筛选
    if (category) {
      query = query.where({ category: category })
    }
    
    // 如果传了搜索关键词，按名称搜索
    if (searchKeyword) {
      query = query.where({
        name: db.RegExp({
          regexp: searchKeyword,
          options: 'i', // 不区分大小写
        })
      })
    }
    
    // 查询课程数据
    const result = await query.get()
    
    return {
      success: true,
      data: result.data, // 返回课程列表
      total: result.data.length
    }
  } catch (err) {
    console.error('获取课程列表失败：', err)
    return {
      success: false,
      error: err.message,
      data: []
    }
  }
}