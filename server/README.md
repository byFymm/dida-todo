# Focusa Server (v0.1.0)

Node.js + Express + TypeScript API。进程内内存存储，适合本地演示。

## 运行

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

- Health: `GET http://localhost:3000/health`
- API 索引: `GET http://localhost:3000/api/v1`

## 开发登录

```bash
# 发送验证码（dev 会返回 devCode，或用 .env 里 DEV_FIXED_OTP=123456）
curl -X POST http://localhost:3000/api/v1/auth/otp/send -H "Content-Type: application/json" -d "{\"phone\":\"13912345678\"}"

curl -X POST http://localhost:3000/api/v1/auth/otp/verify -H "Content-Type: application/json" -d "{\"phone\":\"13912345678\",\"code\":\"123456\"}"
```

管理员种子账号手机号：`13800000000`（同样 OTP `123456`），`role=admin`。

## 主要路由

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/v1/auth/otp/send | 发验证码 |
| POST | /api/v1/auth/otp/verify | 登录 |
| GET | /api/v1/tasks | 任务列表 |
| POST | /api/v1/tasks | 创建任务 |
| POST | /api/v1/sync/push | 同步推送 |
| GET | /api/v1/sync/pull | 同步拉取 |
| POST | /api/v1/ai/decompose | AI 拆解 |
| GET | /api/v1/admin/stats | 管理统计（admin） |

## 下一步

- PostgreSQL + 迁移
- 真实短信
- 支付回调
