// 请求验证中间件
const { validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: '请求参数验证失败',
      details: errors.array().map(err => ({
        字段: err.param,
        错误: err.msg
      }))
    });
  }
  next();
};

module.exports = validate;
