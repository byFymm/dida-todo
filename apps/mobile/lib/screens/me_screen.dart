import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../services/api_client.dart';
import '../services/settings_store.dart';

class MeScreen extends StatefulWidget {
  const MeScreen({super.key});

  @override
  State<MeScreen> createState() => _MeScreenState();
}

class _MeScreenState extends State<MeScreen> {
  final phoneCtrl = TextEditingController();
  final codeCtrl = TextEditingController();
  final apiCtrl = TextEditingController();
  String? message;

  @override
  void dispose() {
    phoneCtrl.dispose();
    codeCtrl.dispose();
    apiCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final settings = context.watch<SettingsStore>();
    apiCtrl.text = settings.apiBase;

    return Scaffold(
      appBar: AppBar(title: const Text('我的')),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          ListTile(
            contentPadding: EdgeInsets.zero,
            title: const Text('账号'),
            subtitle: Text(settings.phone ?? '游客模式（数据仅本机）'),
          ),
          const Divider(),
          Text('API 地址', style: Theme.of(context).textTheme.titleSmall),
          TextField(
            controller: apiCtrl,
            decoration: const InputDecoration(hintText: 'http://10.0.2.2:3000'),
            onSubmitted: (v) => settings.setApiBase(v.trim()),
          ),
          const SizedBox(height: 16),
          if (settings.token == null) ...[
            TextField(
              controller: phoneCtrl,
              keyboardType: TextInputType.phone,
              decoration: const InputDecoration(labelText: '手机号'),
            ),
            const SizedBox(height: 8),
            TextField(
              controller: codeCtrl,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(labelText: '验证码', helperText: '开发环境默认 123456'),
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                OutlinedButton(
                  onPressed: () async {
                    await settings.setApiBase(apiCtrl.text.trim());
                    final api = ApiClient(settings);
                    final r = await api.sendOtp(phoneCtrl.text.trim());
                    setState(() => message = '已发送 ${r['devCode'] ?? ''}');
                  },
                  child: const Text('发送验证码'),
                ),
                const SizedBox(width: 12),
                FilledButton(
                  onPressed: () async {
                    await settings.setApiBase(apiCtrl.text.trim());
                    final api = ApiClient(settings);
                    final r = await api.verifyOtp(phoneCtrl.text.trim(), codeCtrl.text.trim());
                    if (r['token'] != null) {
                      await settings.setSession(
                        token: r['token'] as String,
                        phone: phoneCtrl.text.trim(),
                      );
                      setState(() => message = '登录成功');
                    } else {
                      setState(() => message = r['message']?.toString() ?? '登录失败');
                    }
                  },
                  child: const Text('登录'),
                ),
              ],
            ),
          ] else
            OutlinedButton(onPressed: settings.logout, child: const Text('退出登录')),
          if (message != null) ...[
            const SizedBox(height: 12),
            Text(message!, style: TextStyle(color: Colors.grey.shade700)),
          ],
          const SizedBox(height: 32),
          Text('Focusa v0.1.0', style: Theme.of(context).textTheme.bodySmall),
          const Text('完成 > 记录 · AI 原生个人执行系统'),
        ],
      ),
    );
  }
}
