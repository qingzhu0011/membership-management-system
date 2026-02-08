# 数据库设计文档

## 数据库类型
SQLite 3

## 表结构

### 1. 会员表 (members)

| 字段 | 类型 | 说明 | 约束 |
|------|------|------|------|
| id | INTEGER | 主键 | PRIMARY KEY |
| phone | TEXT | 手机号 | UNIQUE, NOT NULL |
| name | TEXT | 姓名 | NOT NULL |
| level | TEXT | 等级 | DEFAULT 'normal' |
| balance | REAL | 余额 | DEFAULT 0 |
| points | INTEGER | 积分 | DEFAULT 0 |
| total_spent | REAL | 累计消费 | DEFAULT 0 |
| status | TEXT | 状态 | DEFAULT 'active' |
| created_at | DATETIME | 创建时间 | DEFAULT CURRENT_TIMESTAMP |
| created_by | TEXT | 开卡人 | |
| updated_at | DATETIME | 更新时间 | DEFAULT CURRENT_TIMESTAMP |

**索引**:
- `phone` (唯一索引)
- `level` (普通索引)
- `status` (普通索引)

**说明**:
- `level`: 'normal' (普通会员) 或 'premium' (高级会员)
- `status`: 'active' (正常) 或 'frozen' (冻结)

### 2. 消费记录表 (transactions)

| 字段 | 类型 | 说明 | 约束 |
|------|------|------|------|
| id | INTEGER | 主键 | PRIMARY KEY |
| member_id | INTEGER | 会员ID | NOT NULL, FOREIGN KEY |
| amount | REAL | 原始金额 | NOT NULL |
| discount | REAL | 折扣率 | DEFAULT 1.0 |
| final_amount | REAL | 实际支付 | NOT NULL |
| points_earned | INTEGER | 获得积分 | DEFAULT 0 |
| points_used | INTEGER | 使用积分 | DEFAULT 0 |
| category | TEXT | 消费品类 | |
| created_at | DATETIME | 创建时间 | DEFAULT CURRENT_TIMESTAMP |

**索引**:
- `member_id` (普通索引)
- `created_at` (普通索引)
- `category` (普通索引)

### 3. 储值记录表 (recharges)

| 字段 | 类型 | 说明 | 约束 |
|------|------|------|------|
| id | INTEGER | 主键 | PRIMARY KEY |
| member_id | INTEGER | 会员ID | NOT NULL, FOREIGN KEY |
| amount | REAL | 充值金额 | NOT NULL |
| bonus | REAL | 赠送金额 | DEFAULT 0 |
| total | REAL | 总到账 | NOT NULL |
| created_at | DATETIME | 创建时间 | DEFAULT CURRENT_TIMESTAMP |

**索引**:
- `member_id` (普通索引)
- `created_at` (普通索引)

### 4. 积分记录表 (points_log)

| 字段 | 类型 | 说明 | 约束 |
|------|------|------|------|
| id | INTEGER | 主键 | PRIMARY KEY |
| member_id | INTEGER | 会员ID | NOT NULL, FOREIGN KEY |
| points | INTEGER | 积分变动 | NOT NULL |
| type | TEXT | 类型 | NOT NULL |
| description | TEXT | 说明 | |
| created_at | DATETIME | 创建时间 | DEFAULT CURRENT_TIMESTAMP |

**索引**:
- `member_id` (普通索引)
- `type` (普通索引)
- `created_at` (普通索引)

**说明**:
- `type`: 'consume' (消费获得) / 'deduction' (积分抵扣) / 'expire' (过期清零) / 'manual' (手动调整)
- `points`: 正数表示增加，负数表示扣减

### 5. 卡密表 (card_codes)

| 字段 | 类型 | 说明 | 约束 |
|------|------|------|------|
| id | INTEGER | 主键 | PRIMARY KEY |
| code | TEXT | 卡密 | UNIQUE, NOT NULL |
| status | TEXT | 状态 | DEFAULT 'unused' |
| used_by | INTEGER | 使用者 | FOREIGN KEY |
| used_at | DATETIME | 使用时间 | |
| created_at | DATETIME | 创建时间 | DEFAULT CURRENT_TIMESTAMP |

**索引**:
- `code` (唯一索引)
- `status` (普通索引)

**说明**:
- `status`: 'unused' (未使用) 或 'used' (已使用)
- `code` 格式: XXXX-XXXX-XXXX (12位字符，每4位用-分隔)

### 6. 管理员表 (admins)

| 字段 | 类型 | 说明 | 约束 |
|------|------|------|------|
| id | INTEGER | 主键 | PRIMARY KEY |
| username | TEXT | 用户名 | UNIQUE, NOT NULL |
| password | TEXT | 密码(加密) | NOT NULL |
| name | TEXT | 姓名 | |
| created_at | DATETIME | 创建时间 | DEFAULT CURRENT_TIMESTAMP |

**索引**:
- `username` (唯一索引)

## 关系图

```
members (会员表)
  ├── transactions (消费记录) - member_id
  ├── recharges (储值记录) - member_id
  ├── points_log (积分记录) - member_id
  └── card_codes (卡密表) - used_by
```

## 常用查询

### 1. 查询会员完整信息
```sql
SELECT 
  m.*,
  COUNT(DISTINCT t.id) as transaction_count,
  COUNT(DISTINCT r.id) as recharge_count
FROM members m
LEFT JOIN transactions t ON m.id = t.member_id
LEFT JOIN recharges r ON m.id = r.member_id
WHERE m.id = ?
GROUP BY m.id;
```

### 2. 查询会员消费统计
```sql
SELECT 
  DATE(created_at) as date,
  COUNT(*) as count,
  SUM(final_amount) as total
FROM transactions
WHERE member_id = ?
GROUP BY DATE(created_at)
ORDER BY date DESC;
```

### 3. 查询今日/本月统计
```sql
-- 今日
SELECT 
  COUNT(DISTINCT member_id) as member_count,
  COUNT(*) as transaction_count,
  SUM(final_amount) as total_amount
FROM transactions
WHERE DATE(created_at) = DATE('now');

-- 本月
SELECT 
  COUNT(DISTINCT member_id) as member_count,
  COUNT(*) as transaction_count,
  SUM(final_amount) as total_amount
FROM transactions
WHERE strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now');
```

### 4. 查询会员等级分布
```sql
SELECT 
  level,
  COUNT(*) as count,
  SUM(balance) as total_balance,
  SUM(points) as total_points
FROM members
GROUP BY level;
```

## 数据迁移

### 导出数据
```bash
sqlite3 database.db .dump > backup.sql
```

### 导入数据
```bash
sqlite3 database.db < backup.sql
```

## 性能优化建议

1. 定期清理过期数据
2. 为常用查询字段添加索引
3. 使用事务处理批量操作
4. 定期执行 VACUUM 优化数据库
5. 考虑数据归档策略

## 备份策略

1. 每日自动备份数据库文件
2. 保留最近30天的备份
3. 重要操作前手动备份
4. 定期测试备份恢复
