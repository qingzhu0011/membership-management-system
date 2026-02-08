require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./utils/database');
const logger = require('./utils/logger');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 请求日志
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// 路由
app.use('/api/members', require('./routes/members'));
app.use('/api/transactions', require('./routes/transactions'));
app.use('/api/recharges', require('./routes/recharges'));
app.use('/api/points', require('./routes/points'));

// 健康检查
app.get('/health', (req, res) => {
  res.json({ 
    状态: '正常', 
    时间: new Date().toLocaleString('zh-CN'),
    版本: '1.0.0'
  });
});

// 404处理
app.use((req, res) => {
  res.status(404).json({ 
    success: false,
    error: '接口不存在',
    路径: req.path 
  });
});

// 错误处理
app.use(require('./middleware/errorHandler'));

// 启动服务器
app.listen(PORT, () => {
  logger.success(`服务器运行在 http://localhost:${PORT}`);
  logger.info(`API 文档: http://localhost:${PORT}/api`);
  logger.info(`健康检查: http://localhost:${PORT}/health`);
});

// 优雅关闭
process.on('SIGINT', async () => {
  logger.warn('正在关闭服务器...');
  await db.close();
  logger.success('服务器已关闭');
  process.exit(0);
});

module.exports = app;
