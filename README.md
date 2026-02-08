# 会员管理系统 (Membership Management System)

一个轻量化的会员管理系统，专注于核心功能：会员管理、消费储值、等级积分。

## 🎯 核心功能

### 1. 会员基础管理
- ✅ 会员增删改查（手机号唯一标识）
- ✅ 开卡/激活（手动开卡、卡密兑换）
- ✅ 会员状态管理（正常/冻结）

### 2. 等级与权益
- ✅ 固定等级设置（普通会员/高级会员）
- ✅ 等级权益（消费折扣、积分倍率）
- ✅ 自动升级（按累计消费金额）

### 3. 消费与储值
- ✅ 消费记录（自动扣折扣、计算积分）
- ✅ 储值功能（充值送余额）
- ✅ 余额/消费查询

### 4. 积分管理
- ✅ 积分生成（消费送积分，等级倍率）
- ✅ 积分使用（余额抵扣）
- ✅ 积分清零规则

### 5. 查询统计
- ✅ 会员端查询（余额、积分、消费记录）
- ✅ 管理端统计（会员总数、消费统计）
- ✅ 明细查询

### 6. 操作辅助
- ✅ 手机号快速搜索
- ✅ 数据导出（Excel）

## 🛠️ 技术栈

- **前端**: React 18 + Ant Design 5
- **后端**: Node.js + Express
- **数据库**: SQLite (轻量化，无需额外安装)
- **其他**: JWT 认证、Excel 导出

## 📦 项目结构

```
membership-management-system/
├── backend/                 # 后端代码
│   ├── src/
│   │   ├── controllers/    # 控制器
│   │   ├── models/         # 数据模型
│   │   ├── routes/         # 路由
│   │   ├── middleware/     # 中间件
│   │   ├── utils/          # 工具函数
│   │   └── app.js          # 应用入口
│   ├── database.db         # SQLite 数据库
│   └── package.json
├── frontend/               # 前端代码
│   ├── src/
│   │   ├── components/    # 组件
│   │   ├── pages/         # 页面
│   │   ├── services/      # API 服务
│   │   ├── utils/         # 工具函数
│   │   └── App.jsx        # 应用入口
│   └── package.json
├── docs/                  # 文档
│   ├── API.md            # API 文档
│   ├── DATABASE.md       # 数据库设计
│   └── DEPLOY.md         # 部署指南
└── README.md
```

## 🚀 快速开始

### 环境要求
- Node.js >= 16
- npm 或 yarn

### 安装依赖

```bash
# 安装后端依赖
cd backend
npm install

# 安装前端依赖
cd ../frontend
npm install
```

### 启动项目

```bash
# 启动后端 (端口 3000)
cd backend
npm start

# 启动前端 (端口 5173)
cd frontend
npm run dev
```

### 访问系统

- 前端地址: http://localhost:5173
- 后端 API: http://localhost:3000/api

### 默认账号

- 管理员: admin / admin123
- 测试会员: 13800138000

## 📊 数据库设计

### 会员表 (members)
- id, phone, name, level, balance, points, total_spent, status, created_at, created_by

### 消费记录表 (transactions)
- id, member_id, amount, discount, points_earned, category, created_at

### 储值记录表 (recharges)
- id, member_id, amount, bonus, created_at

### 积分记录表 (points_log)
- id, member_id, points, type, description, created_at

### 卡密表 (card_codes)
- id, code, status, used_by, used_at, created_at

## 📖 使用说明

### 会员管理
1. 新增会员：填写手机号、姓名
2. 开卡激活：手动开卡或卡密兑换
3. 状态管理：冻结/解冻会员

### 消费操作
1. 输入手机号搜索会员
2. 输入消费金额和品类
3. 系统自动计算折扣和积分

### 储值操作
1. 选择会员
2. 输入充值金额
3. 系统自动计算赠送金额

### 积分使用
1. 消费时可选择积分抵扣
2. 100 积分 = 1 元

## 🔧 配置说明

### 等级配置 (backend/src/config/levels.js)
```javascript
{
  normal: { name: '普通会员', discount: 0.98, pointsRate: 1.0, upgradeThreshold: 0 },
  premium: { name: '高级会员', discount: 0.90, pointsRate: 1.2, upgradeThreshold: 500 }
}
```

### 储值赠送规则 (backend/src/config/recharge.js)
```javascript
{
  100: 10,   // 充100送10
  500: 60,   // 充500送60
  1000: 150  // 充1000送150
}
```

## 📈 功能特点

- ✅ **轻量化设计**: 剔除复杂功能，专注核心业务
- ✅ **自动化处理**: 等级升级、积分计算全自动
- ✅ **快速操作**: 手机号快速搜索，一键完成操作
- ✅ **数据导出**: 支持 Excel 导出，方便对账
- ✅ **权限管理**: 管理员/会员分离，数据安全

## 🔐 安全特性

- JWT Token 认证
- 密码加密存储
- SQL 注入防护
- XSS 攻击防护

## 📝 开发计划

- [x] 基础架构搭建
- [x] 会员管理模块
- [x] 消费储值模块
- [x] 等级积分模块
- [x] 查询统计模块
- [ ] 移动端适配
- [ ] 微信小程序版本

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 👥 作者

Created with ❤️ by AI Assistant

---

**最后更新**: 2026-02-08
