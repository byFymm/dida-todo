# 分支与版本管理规范

| 字段 | 内容 |
|------|------|
| 仓库 | https://github.com/byFymm/dida-todo |
| 日期 | 2026-07-22 |
| 适用 | Solo + AI 协作 |

---

## 1. 长期分支

| 分支 | 职责 | 是否直接部署 |
|------|------|----------------|
| **`main`** | **唯一整合主干**：App + 后端 + 管理后台 + docs 的可打包全集；每个发布版本在此打 tag | 生产/发布以此为准 |
| **`backend`** | 仅后端（`server/`）日常开发与迭代 | 可单独部署 API |
| **`app`** | 仅 Flutter 客户端（`apps/mobile/`） | 出安装包 |
| **`admin`** | 仅管理后台（`admin/`） | 单独部署静态/Node |

> 原则：**功能在对应功能分支开发 → 验证后合并进 `main` → 在 `main` 打版本 tag。**  
> 不要在 `main` 上直接做大块实验性改动（热修除外）。

---

## 2. 版本分支 / Tag

| 类型 | 命名 | 说明 |
|------|------|------|
| 发布 Tag | `v主.次.修订` 如 `v0.1.0` | **只打在 `main`** |
| 版本冻结分支（可选） | `release/v0.1` | 某大版本只收 bugfix 时从 main 拉出 |
| 热修 | `hotfix/描述` | 从 main 或 release 拉，修完合回 main 与对应功能分支 |

**版次含义（本项目）**

| 版本 | 目标 |
|------|------|
| `v0.1.x` | 脚手架 + 本地竖切可演示 |
| `v0.2.x` | 云同步 + 登录 |
| `v0.3.x` | AI 拆解 + 额度 |
| `v0.4.x` | 支付/合规/Onboarding |
| `v1.0.0` | 首端商店上架 |

---

## 3. 目录与分支的对应关系

```
dida-todo/
├── apps/mobile/   ← 主要在分支 app 上改
├── server/        ← 主要在分支 backend 上改
├── admin/         ← 主要在分支 admin 上改
├── docs/          ← 可在 main 直接改，或任意分支改后合 main
└── README.md
```

合并到 `main` 时保留完整 monorepo，互不删除他端目录。

---

## 4. 日常命令

### 4.1 首次克隆

```bash
git clone https://github.com/byFymm/dida-todo.git
cd dida-todo
git checkout main
git pull origin main
```

### 4.2 在功能分支开发

```bash
git fetch origin
git checkout backend          # 或 app / admin
git pull origin backend

# ... 改 server/ ...

git add server/
git commit -m "feat(server): 简述

- 要点1
- 要点2
"
git push origin backend
```

### 4.3 合并进 main（整合一版）

```bash
git checkout main
git pull origin main
git merge backend -m "merge(backend): 合入 API 更新说明"
git merge app -m "merge(app): 合入客户端更新说明"
git merge admin -m "merge(admin): 合入后台更新说明"
git push origin main
```

### 4.4 打版本（只在 main）

```bash
git checkout main
git pull origin main
# 更新各 package 版本号与 CHANGELOG 后：
git add -A
git commit -m "chore(release): v0.1.0

- 后端：...
- App：...
- 管理后台：...
- 文档：...
"
git tag -a v0.1.0 -m "v0.1.0: 脚手架与本地竖切骨架"
git push origin main --tags
```

### 4.5 拉取最新

```bash
git checkout main && git pull origin main
git checkout backend && git pull origin backend
# app / admin 同理
```

---

## 5. Commit 备注规范

格式：

```
<type>(<scope>): <摘要，宜中文或英文，一行]

[可选正文：为什么改、影响面]

[可选页脚]
```

| type | 用途 |
|------|------|
| `feat` | 新功能 |
| `fix` | 修 bug |
| `docs` | 仅文档 |
| `chore` | 工程/依赖/发布 |
| `refactor` | 重构无行为变化 |
| `test` | 测试 |
| `merge` | 分支合并（可用） |

| scope | 含义 |
|-------|------|
| `server` / `api` | 后端 |
| `app` / `mobile` | Flutter 客户端 |
| `admin` | 管理后台 |
| `docs` | 文档 |
| `release` | 发版 |
| `repo` | 仓库级（gitignore、分支策略） |

**好例子**

```
feat(app): 今日页焦点列表与规则规划

- 离线 drift 存储任务
- 按截止日与优先级生成 3–5 条焦点
```

**避免**

```
update
fix
改了一下
```

---

## 6. 推送 / 保护建议

- `main`：尽量 **PR 合并**（Solo 可直接 merge，但 commit 必须写清）。  
- 推送前：`git status` / 确认不包含 `.env`、密钥。  
- 每个逻辑改动一次 commit，避免「周五下午一锅端」无法回滚。

---

## 7. 与 Solo 全流程计划的关系

执行节奏仍以 [full-development-plan.md](../prd/full-development-plan.md) 为准。  
分支策略解决的是 **代码放哪、怎么合并与打版**，不替代产品阶段门禁。
