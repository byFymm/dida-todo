# dida-todo / Focusa

对标嘀嗒清单的 **AI 原生** 个人任务与专注产品（工作名 Focusa）。

> 嘀嗒帮你「管理任务」；我们帮你「今天真正做完该做的事」。

## 仓库结构

```
dida-todo/
├── apps/mobile/     # Flutter 客户端（分支 app）
├── server/          # Node.js API（分支 backend）
├── admin/           # 管理后台 Vite+React（分支 admin）
├── docs/            # 产品 / 工程文档
├── CHANGELOG.md     # 版本更新说明
└── README.md
```

## 分支

| 分支 | 内容 |
|------|------|
| `main` | 整合主干，发版与 tag 只在此进行 |
| `backend` | 后端开发 |
| `app` | Flutter 客户端开发 |
| `admin` | 管理后台开发 |

详见 [docs/engineering/branching.md](docs/engineering/branching.md)。

## 文档

| 文档 | 说明 |
|------|------|
| [全流程开发计划](docs/prd/full-development-plan.md) | **Solo 执行主文档** |
| [PRD v1.1](docs/prd/prd-v1.md) | 产品定义 |
| [分支规范](docs/engineering/branching.md) | 拉取/推送/备注 |
| [CHANGELOG](CHANGELOG.md) | 每版更新内容 |

## 快速开始

### 后端

```bash
cd server
cp .env.example .env
npm install
npm run dev
# http://localhost:3000/health
```

### 管理后台

```bash
cd admin
npm install
npm run dev
# http://localhost:5173  默认账号见 admin/README
```

### App（需本机安装 Flutter）

```bash
cd apps/mobile
flutter pub get
flutter run
```

## 版本

当前目标版本：**v0.1.0**（脚手架）。见 [CHANGELOG.md](CHANGELOG.md)。

## License

Private / TBD.
