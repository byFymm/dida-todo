import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:provider/provider.dart';
import '../models/task.dart';
import '../services/focus_timer.dart';
import '../services/task_store.dart';
import '../widgets/quick_add_sheet.dart';
import 'focus_screen.dart';

class TodayScreen extends StatelessWidget {
  const TodayScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = context.watch<TaskStore>();
    final focus = store.todayFocus;
    final done = store.todayDoneCount;
    final plan = focus.length;
    final progress = plan == 0 ? 0.0 : done / (done + plan);

    final greeting = _greeting();
    final date = DateFormat('EEE M/d', 'en').format(DateTime.now());

    return SafeArea(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 16, 20, 8),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('$greeting · $date', style: Theme.of(context).textTheme.titleMedium),
                const SizedBox(height: 8),
                Text(
                  plan == 0 && done == 0 ? '今天还没安排' : '今日 $done/${done + plan} 完成',
                  style: Theme.of(context).textTheme.bodySmall,
                ),
                const SizedBox(height: 8),
                ClipRRect(
                  borderRadius: BorderRadius.circular(4),
                  child: LinearProgressIndicator(value: progress.clamp(0, 1), minHeight: 6),
                ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
            child: Row(
              children: [
                Text('焦点', style: Theme.of(context).textTheme.titleSmall),
                const Spacer(),
                TextButton(
                  onPressed: () => store.planTodayAction(),
                  child: const Text('规划今天 ✨'),
                ),
              ],
            ),
          ),
          Expanded(
            child: focus.isEmpty
                ? Center(
                    child: Padding(
                      padding: const EdgeInsets.all(32),
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(Icons.wb_sunny_outlined, size: 48, color: Colors.grey.shade400),
                          const SizedBox(height: 12),
                          const Text('今天还是空白的', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600)),
                          const SizedBox(height: 8),
                          Text(
                            '说一句就行，比如「周五前交方案 高优」',
                            textAlign: TextAlign.center,
                            style: TextStyle(color: Colors.grey.shade600),
                          ),
                        ],
                      ),
                    ),
                  )
                : ListView.separated(
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    itemCount: focus.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 8),
                    itemBuilder: (context, i) {
                      final t = focus[i];
                      return _FocusTile(task: t);
                    },
                  ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
            child: Row(
              children: [
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: () => showQuickAdd(context),
                    icon: const Icon(Icons.add),
                    label: const Text('添加'),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: FilledButton.icon(
                    onPressed: () => store.planTodayAction(),
                    icon: const Icon(Icons.auto_awesome),
                    label: const Text('规划今天'),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  String _greeting() {
    final h = DateTime.now().hour;
    if (h < 12) return '早上好';
    if (h < 18) return '下午好';
    return '晚上好';
  }
}

class _FocusTile extends StatelessWidget {
  const _FocusTile({required this.task});
  final FocusTask task;

  @override
  Widget build(BuildContext context) {
    final store = context.read<TaskStore>();
    final timer = context.read<FocusTimerController>();
    return Material(
      color: Theme.of(context).colorScheme.surface,
      borderRadius: BorderRadius.circular(12),
      child: ListTile(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        leading: IconButton(
          icon: Icon(task.completed ? Icons.check_circle : Icons.circle_outlined),
          onPressed: () => store.toggleComplete(task.id),
        ),
        title: Text(task.title),
        subtitle: Text([
          if (task.dueAt != null) DateFormat('M/d HH:mm').format(task.dueAt!),
          if (task.estimateMinutes != null) '${task.estimateMinutes}m',
          task.priority.name,
        ].where((e) => e.isNotEmpty).join(' · ')),
        trailing: IconButton(
          icon: const Icon(Icons.play_arrow_rounded),
          onPressed: () {
            timer.bindTask(id: task.id, title: task.title);
            timer.reset();
            Navigator.of(context).push(MaterialPageRoute(builder: (_) => const FocusScreen()));
          },
        ),
      ),
    );
  }
}
