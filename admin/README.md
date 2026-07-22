# Focusa Admin (v0.1.0)

Vite + React + TypeScript 管理后台。

## 运行

1. 先启动 API：`cd server && npm run dev`
2. 启动后台：

```bash
cd admin
cp .env.example .env
npm install
npm run dev
```

浏览器打开终端提示的本地地址（默认 http://localhost:5173）。

## 登录

| 项 | 值 |
|----|-----|
| 手机 | `13800000000` |
| 验证码 | `123456` |

需服务端已启动且种子管理员存在。

## 环境变量

`VITE_API_BASE` — API 根地址，默认 `http://localhost:3000`
