import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../services/focus_timer.dart';

class FocusScreen extends StatelessWidget {
  const FocusScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final timer = context.watch<FocusTimerController>();

    return Scaffold(
      appBar: AppBar(title: const Text('专注')),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Text(
                timer.taskTitle ?? '自由专注',
                style: Theme.of(context).textTheme.titleMedium,
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 24),
              Text(
                timer.display,
                style: Theme.of(context).textTheme.displayLarge?.copyWith(
                      fontFeatures: const [FontFeature.tabularFigures()],
                      fontWeight: FontWeight.w300,
                    ),
              ),
              const SizedBox(height: 8),
              Text('已完成番茄 ${timer.completedPomodoros} · 今日专注 ${(timer.focusedSecondsToday / 60).floor()} 分钟'),
              const SizedBox(height: 32),
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  FilledButton(
                    onPressed: timer.running ? timer.pause : timer.start,
                    child: Text(timer.running ? '暂停' : '开始'),
                  ),
                  const SizedBox(width: 16),
                  OutlinedButton(onPressed: timer.reset, child: const Text('重置')),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}
