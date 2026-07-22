# Focusa Mobile (Flutter) v0.1.0

AI 原生个人执行：今日计划 · 快速添加 · 番茄专注。

## 环境

- Flutter 3.22+（需本机安装 SDK：https://docs.flutter.dev/get-started）
- 可选：连接 `server` 的 API（默认 `http://10.0.2.2:3000` Android 模拟器）

## 运行

```bash
cd apps/mobile
flutter pub get
flutter run
```

## 功能（v0.1）

- 四 Tab：今日 / 收集 / 专注 / 我的
- 内存 + SharedPreferences 简易持久（后续换 drift/SQLite）
- 本地 NLP：识别「今天/明天/周X/高优」等
- 今日规则焦点（最多 5 条）
- 番茄 25 分钟计时（前台）
- 设置中可配置 API Base，预留登录

## 目录

```
lib/
  main.dart
  app.dart
  models/
  services/
  screens/
  widgets/
  theme/
```
