// 日志工具
const logger = {
  info: (message) => {
    console.log(`[信息] ${new Date().toLocaleString('zh-CN')} - ${message}`);
  },
  
  error: (message, error) => {
    console.error(`[错误] ${new Date().toLocaleString('zh-CN')} - ${message}`);
    if (error) console.error(error);
  },
  
  warn: (message) => {
    console.warn(`[警告] ${new Date().toLocaleString('zh-CN')} - ${message}`);
  },
  
  success: (message) => {
    console.log(`[成功] ${new Date().toLocaleString('zh-CN')} - ${message}`);
  }
};

module.exports = logger;
