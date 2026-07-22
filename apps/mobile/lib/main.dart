import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'app.dart';
import 'services/task_store.dart';
import 'services/focus_timer.dart';
import 'services/settings_store.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final settings = SettingsStore();
  await settings.load();
  final tasks = TaskStore();
  await tasks.load();
  final focus = FocusTimerController();

  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider.value(value: settings),
        ChangeNotifierProvider.value(value: tasks),
        ChangeNotifierProvider.value(value: focus),
      ],
      child: const FocusaApp(),
    ),
  );
}
