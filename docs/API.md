# API 文档

## 基础信息

- 基础URL: `http://localhost:3000/api`
- 数据格式: JSON
- 字符编码: UTF-8

## 响应格式

### 成功响应
```json
{
  "success": true,
  "data": {}
}
```

### 错误响应
```json
{
  "error": "错误信息"
}
```

## 会员管理 API

### 1. 创建会员
**POST** `/members`

请求体:
```json
{
  "phone": "13800138000",
  "name": "张三"
}
```

### 2. 卡密开卡
**POST** `/members/activate`

请求体:
```json
{
  "phone": "13800138000",
  "name": "张三",
  "code": "ABCD-1234-EFGH-5678"
}
```

### 3. 获取会员列表
**GET** `/members?status=active&level=normal&search=138&limit=50`

### 4. 手机号搜索会员
**GET** `/members/phone/:phone`

### 5. 获取会员详情
**GET** `/members/:id`

### 6. 更新会员信息
**PUT** `/members/:id`

请求体:
```json
{
  "name": "李四"
}
```

### 7. 冻结/解冻会员
**PUT** `/members/:id/status`

请求体:
```json
{
  "status": "frozen"  // active 或 frozen
}
```

### 8. 删除会员
**DELETE** `/members/:id`

### 9. 获取会员统计
**GET** `/members/stats`

### 10. 获取等级配置
**GET** `/members/levels`

## 消费记录 API

### 1. 创建消费记录
**POST** `/transactions`

请求体:
```json
{
  "member_id": 1,
  "amount": 100,
  "category": "餐饮",
  "use_points": 0  // 可选，使用积分数量
}
```

### 2. 获取消费记录列表
**GET** `/transactions?member_id=1&start_date=2024-01-01&end_date=2024-12-31&category=餐饮&limit=50`

### 3. 获取会员消费记录
**GET** `/transactions/member/:member_id?limit=50`

### 4. 获取消费统计
**GET** `/transactions/stats?start_date=2024-01-01&end_date=2024-12-31`

## 储值记录 API

### 1. 创建储值记录
**POST** `/recharges`

请求体:
```json
{
  "member_id": 1,
  "amount": 100
}
```

### 2. 获取储值记录列表
**GET** `/recharges?member_id=1&start_date=2024-01-01&end_date=2024-12-31&limit=50`

### 3. 获取会员储值记录
**GET** `/recharges/member/:member_id?limit=50`

### 4. 获取储值统计
**GET** `/recharges/stats?start_date=2024-01-01&end_date=2024-12-31`

### 5. 获取充值规则
**GET** `/recharges/rules`

## 积分记录 API

### 1. 获取积分记录列表
**GET** `/points?member_id=1&type=consume&start_date=2024-01-01&end_date=2024-12-31&limit=50`

### 2. 获取会员积分记录
**GET** `/points/member/:member_id?limit=50`

### 3. 手动调整积分
**POST** `/points/adjust`

请求体:
```json
{
  "member_id": 1,
  "points": 100,  // 正数增加，负数扣减
  "description": "活动赠送"
}
```

### 4. 年底清零积分
**POST** `/points/expire`

请求体:
```json
{
  "year": 2024
}
```

### 5. 获取积分配置
**GET** `/points/config`

## 状态码说明

- `200` - 成功
- `400` - 请求参数错误
- `404` - 资源不存在
- `500` - 服务器错误

## 业务规则

### 会员等级
- **普通会员**: 9.8折，1倍积分，无门槛
- **高级会员**: 9折，1.2倍积分，累计消费500元升级

### 储值赠送
- 充100送10
- 充500送60
- 充1000送150

### 积分规则
- 消费1元 = 1积分（乘以等级倍率）
- 100积分 = 1元（抵扣）
- 每年年底自动清零

### 消费流程
1. 输入消费金额
2. 自动计算折扣（根据会员等级）
3. 可选择使用积分抵扣
4. 扣除余额
5. 获得积分（根据实际支付金额）
6. 更新累计消费，自动检查升级

## 示例场景

### 场景1: 新会员开卡并消费
```bash
# 1. 创建会员
POST /api/members
{
  "phone": "13800138000",
  "name": "张三"
}

# 2. 储值
POST /api/recharges
{
  "member_id": 1,
  "amount": 500
}
# 实际到账: 500 + 60 = 560元

# 3. 消费
POST /api/transactions
{
  "member_id": 1,
  "amount": 100,
  "category": "餐饮"
}
# 实际支付: 100 * 0.98 = 98元
# 获得积分: 98 * 1.0 = 98分
```

### 场景2: 使用积分抵扣
```bash
POST /api/transactions
{
  "member_id": 1,
  "amount": 100,
  "use_points": 200
}
# 折后金额: 100 * 0.98 = 98元
# 积分抵扣: 200 / 100 = 2元
# 实际支付: 98 - 2 = 96元
# 获得积分: 96 * 1.0 = 96分
```

### 场景3: 会员升级
```bash
# 会员累计消费达到500元后自动升级为高级会员
# 之后享受9折和1.2倍积分
```
