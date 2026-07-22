import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../services/task_store.dart';
import '../widgets/quick_add_sheet.dart';

class InboxScreen extends StatelessWidget {
  const InboxScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = context.watch<TaskStore>();
    final items = store.tasks;

    return Scaffold(
      appBar: AppBar(title: const Text('收集箱')),
      floatingActionButton: FloatingActionButton(
        onPressed: () => showQuickAdd(context),
        child: const Icon(Icons.add),
      ),
      body: items.isEmpty
          ? const Center(child: Text('还没有任务，点 + 快速添加'))
          : ListView.builder(
              itemCount: items.length,
              itemBuilder: (context, i) {
                final t = items[i];
                return Dismissible(
                  key: ValueKey(t.id),
                  background: Container(color: Colors.green, alignment: Alignment.centerLeft, padding: const EdgeInsets.only(left: 20), child: const Icon(Icons.check, color: Colors.white)),
                  secondaryBackground: Container(color: Colors.red, alignment: Alignment.centerRight, padding: const EdgeInsets.only(right: 20), child: const Icon(Icons.delete, color: Colors.white)),
                  confirmDismiss: (dir) async {
                    if (dir == DismissDirection.startToEnd) {
                      await store.toggleComplete(t.id);
                      return false;
                    }
                    await store.deleteTask(t.id);
                    return true;
                  },
                  child: ListTile(
                    title: Text(t.title),
                    subtitle: Text(t.inToday ? '今日焦点' : '收集箱'),
                    trailing: IconButton(
                      icon: Icon(t.inToday ? Icons.star : Icons.star_border),
                      onPressed: () => store.setInToday(t.id, !t.inToday),
                    ),
                  ),
                );
              },
            ),
    );
  }
}
