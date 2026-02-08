# 部署指南

## 本地开发部署

### 1. 环境准备

确保已安装：
- Node.js >= 16.0.0
- npm >= 8.0.0

### 2. 克隆项目

```bash
git clone <repository-url>
cd membership-management-system
```

### 3. 安装依赖

```bash
# 安装后端依赖
cd backend
npm install

# 如果需要前端
cd ../frontend
npm install
```

### 4. 配置环境变量

```bash
cd backend
cp .env.example .env
# 编辑 .env 文件，修改配置
```

### 5. 初始化数据库

```bash
cd backend
npm run init-db
```

### 6. 启动服务

```bash
# 开发模式（自动重启）
npm run dev

# 生产模式
npm start
```

### 7. 访问系统

- 后端API: http://localhost:3000
- 健康检查: http://localhost:3000/health

## 生产环境部署

### 方案1: 使用 PM2

#### 安装 PM2
```bash
npm install -g pm2
```

#### 启动应用
```bash
cd backend
pm2 start src/app.js --name membership-api
```

#### PM2 常用命令
```bash
pm2 list              # 查看所有进程
pm2 logs              # 查看日志
pm2 restart membership-api  # 重启
pm2 stop membership-api     # 停止
pm2 delete membership-api   # 删除
```

#### 开机自启动
```bash
pm2 startup
pm2 save
```

### 方案2: 使用 Docker

#### 创建 Dockerfile
```dockerfile
FROM node:16-alpine

WORKDIR /app

COPY backend/package*.json ./
RUN npm install --production

COPY backend/ ./

EXPOSE 3000

CMD ["node", "src/app.js"]
```

#### 构建镜像
```bash
docker build -t membership-system .
```

#### 运行容器
```bash
docker run -d \
  --name membership-api \
  -p 3000:3000 \
  -v $(pwd)/database.db:/app/database.db \
  membership-system
```

### 方案3: 使用 Nginx 反向代理

#### Nginx 配置
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location / {
        root /var/www/membership-frontend;
        try_files $uri $uri/ /index.html;
    }
}
```

## 数据库管理

### 备份数据库
```bash
# 手动备份
cp database.db database.backup.$(date +%Y%m%d).db

# 自动备份脚本
cat > backup.sh << 'SCRIPT'
#!/bin/bash
BACKUP_DIR="./backups"
mkdir -p $BACKUP_DIR
cp database.db "$BACKUP_DIR/database.$(date +%Y%m%d_%H%M%S).db"
# 保留最近30天的备份
find $BACKUP_DIR -name "database.*.db" -mtime +30 -delete
SCRIPT

chmod +x backup.sh
```

### 定时备份（使用 cron）
```bash
# 编辑 crontab
crontab -e

# 添加每天凌晨2点备份
0 2 * * * /path/to/backup.sh
```

### 恢复数据库
```bash
# 停止服务
pm2 stop membership-api

# 恢复备份
cp database.backup.20240101.db database.db

# 启动服务
pm2 start membership-api
```

## 性能优化

### 1. 数据库优化
```bash
# 定期执行 VACUUM
sqlite3 database.db "VACUUM;"

# 分析查询性能
sqlite3 database.db "EXPLAIN QUERY PLAN SELECT ..."
```

### 2. 应用优化
- 启用 gzip 压缩
- 使用连接池
- 添加缓存层（Redis）
- 静态资源 CDN

### 3. 监控
```bash
# 使用 PM2 监控
pm2 monit

# 查看资源使用
pm2 show membership-api
```

## 安全建议

### 1. 环境变量
- 不要将 .env 文件提交到 Git
- 生产环境使用强密码
- 定期更换 JWT_SECRET

### 2. 数据库
- 定期备份
- 限制数据库文件权限
- 使用加密存储敏感数据

### 3. API 安全
- 启用 HTTPS
- 添加请求频率限制
- 实现 JWT 认证
- 输入验证和过滤

### 4. 服务器
- 使用防火墙
- 定期更新系统
- 监控异常访问
- 日志审计

## 故障排查

### 常见问题

#### 1. 端口被占用
```bash
# 查找占用端口的进程
lsof -i :3000
# 或
netstat -tulpn | grep 3000

# 杀死进程
kill -9 <PID>
```

#### 2. 数据库锁定
```bash
# 检查数据库连接
sqlite3 database.db ".timeout 5000"

# 如果持续锁定，重启应用
pm2 restart membership-api
```

#### 3. 内存泄漏
```bash
# 查看内存使用
pm2 show membership-api

# 重启应用
pm2 restart membership-api
```

#### 4. 日志查看
```bash
# PM2 日志
pm2 logs membership-api

# 系统日志
tail -f /var/log/syslog
```

## 更新部署

### 1. 拉取最新代码
```bash
git pull origin main
```

### 2. 安装新依赖
```bash
cd backend
npm install
```

### 3. 备份数据库
```bash
./backup.sh
```

### 4. 重启服务
```bash
pm2 restart membership-api
```

### 5. 验证
```bash
curl http://localhost:3000/health
```

## 监控和日志

### 1. 应用监控
```bash
# PM2 监控
pm2 monit

# 查看详细信息
pm2 show membership-api
```

### 2. 日志管理
```bash
# 查看实时日志
pm2 logs membership-api --lines 100

# 清空日志
pm2 flush
```

### 3. 性能监控
- 使用 PM2 Plus（付费）
- 集成 New Relic
- 使用 Prometheus + Grafana

## 扩展部署

### 负载均衡
```bash
# 使用 PM2 集群模式
pm2 start src/app.js -i max --name membership-api
```

### 多实例部署
```nginx
upstream membership_backend {
    server 127.0.0.1:3000;
    server 127.0.0.1:3001;
    server 127.0.0.1:3002;
}

server {
    location /api {
        proxy_pass http://membership_backend;
    }
}
```

## 联系支持

如有问题，请：
1. 查看日志文件
2. 检查配置文件
3. 参考 API 文档
4. 提交 Issue

---

**最后更新**: 2026-02-08
