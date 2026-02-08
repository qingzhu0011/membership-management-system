// 统一错误处理中间件
const errorHandler = (err, req, res, next) => {
  console.error(`[错误] ${new Date().toLocaleString('zh-CN')} - ${err.message}`);
  
  // 开发环境返回详细错误
  if (process.env.NODE_ENV === 'development') {
    return res.status(500).json({
      success: false,
      error: '服务器内部错误',
      message: err.message,
      stack: err.stack
    });
  }
  
  // 生产环境返回简单错误
  res.status(500).json({
    success: false,
    error: '服务器内部错误，请稍后重试'
  });
};

module.exports = errorHandler;
