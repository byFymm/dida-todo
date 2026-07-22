import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../models/task.dart';
import '../services/nlp_parser.dart';
import '../services/task_store.dart';

Future<void> showQuickAdd(BuildContext context) async {
  await showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    showDragHandle: true,
    builder: (ctx) => Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.of(ctx).viewInsets.bottom),
      child: const QuickAddSheet(),
    ),
  );
}

class QuickAddSheet extends StatefulWidget {
  const QuickAddSheet({super.key});

  @override
  State<QuickAddSheet> createState() => _QuickAddSheetState();
}

class _QuickAddSheetState extends State<QuickAddSheet> {
  final ctrl = TextEditingController();
  NlpResult? parsed;

  @override
  void initState() {
    super.initState();
    ctrl.addListener(_onChanged);
  }

  void _onChanged() {
    setState(() => parsed = NlpParser.parse(ctrl.text));
  }

  @override
  void dispose() {
    ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final p = parsed;
    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text('添加任务', style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 12),
            TextField(
              controller: ctrl,
              autofocus: true,
              decoration: const InputDecoration(
                hintText: '✨ 试试：周五前交方案 高优',
                border: OutlineInputBorder(),
              ),
              minLines: 1,
              maxLines: 3,
            ),
            if (p != null && ctrl.text.trim().isNotEmpty) ...[
              const SizedBox(height: 12),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  if (p.dueAt != null)
                    Chip(label: Text('${p.dueAt!.month}/${p.dueAt!.day} ${p.dueAt!.hour}:${p.dueAt!.minute.toString().padLeft(2, '0')}')),
                  if (p.priority != TaskPriority.none) Chip(label: Text(p.priority.name)),
                  Chip(label: Text(p.title, overflow: TextOverflow.ellipsis)),
                ],
              ),
            ],
            const SizedBox(height: 16),
            FilledButton(
              onPressed: ctrl.text.trim().isEmpty
                  ? null
                  : () async {
                      await context.read<TaskStore>().addFromNlp(ctrl.text);
                      if (context.mounted) Navigator.pop(context);
                    },
              child: const Text('添加任务'),
            ),
          ],
        ),
      ),
    );
  }
}
