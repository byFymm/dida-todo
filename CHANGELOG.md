# 更新日志

本仓库所有**发布版本**记在此（只记录打在 `main` 上的 tag）。

格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

---

## [Unreleased]

### 计划

- App 离线主路径打磨
- 后端同步与鉴权联调
- 管理后台真实数据对接

---

## [0.1.0] - 2026-07-22

### Added

- **仓库**：monorepo 结构（`apps/mobile`、`server`、`admin`、`docs`）
- **分支策略**：`main` / `backend` / `app` / `admin`，规范见 `docs/engineering/branching.md`
- **文档**：产品调研、PRD、Solo 全流程计划、三屏设计说明
- **server**：Node.js + Express + TypeScript API 骨架（健康检查、任务、鉴权 stub、AI stub、同步 stub）
- **apps/mobile**：Flutter 工程骨架（四 Tab、今日/收集/专注/我的、本地模型与 Repository 接口）
- **admin**：Vite + React + TypeScript 管理后台骨架（登录页、仪表盘、用户/订阅占位）

### Notes

- 本机若无 Flutter SDK，需安装后于 `apps/mobile` 执行 `flutter pub get`
- 后端默认内存存储，适合本地演示；生产需接 PostgreSQL（后续版本）
