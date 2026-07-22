import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:uuid/uuid.dart';
import '../models/task.dart';
import 'nlp_parser.dart';

class TaskStore extends ChangeNotifier {
  static const _key = 'focusa_tasks_v1';
  final _uuid = const Uuid();
  final List<FocusTask> _tasks = [];

  List<FocusTask> get tasks =>
      List.unmodifiable(_tasks.where((t) => !t.completed));

  List<FocusTask> get all => List.unmodifiable(_tasks);

  List<FocusTask> get todayFocus {
    final open = _tasks.where((t) => !t.completed).toList();
    final pinned = open.where((t) => t.inToday).toList();
    if (pinned.isNotEmpty) {
      return pinned.take(5).toList();
    }
    return planToday(open);
  }

  int get todayDoneCount =>
      _tasks.where((t) => t.completed && _isSameDay(t.updatedAt, DateTime.now())).length;

  Future<void> load() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_key);
    _tasks.clear();
    if (raw != null) {
      final list = jsonDecode(raw) as List;
      for (final e in list) {
        _tasks.add(FocusTask.fromJson(Map<String, dynamic>.from(e as Map)));
      }
    }
    notifyListeners();
  }

  Future<void> _persist() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(
      _key,
      jsonEncode(_tasks.map((e) => e.toJson()).toList()),
    );
  }

  Future<FocusTask> addFromNlp(String input) async {
    final parsed = NlpParser.parse(input);
    final task = FocusTask(
      id: _uuid.v4(),
      title: parsed.title,
      dueAt: parsed.dueAt,
      priority: parsed.priority,
      estimateMinutes: parsed.estimateMinutes,
      inToday: parsed.dueAt != null && _isSameDay(parsed.dueAt!, DateTime.now()),
    );
    _tasks.insert(0, task);
    await _persist();
    notifyListeners();
    return task;
  }

  Future<void> toggleComplete(String id) async {
    final t = _tasks.cast<FocusTask?>().firstWhere((e) => e?.id == id, orElse: () => null);
    if (t == null) return;
    t.completed = !t.completed;
    t.updatedAt = DateTime.now();
    if (t.completed) t.inToday = false;
    await _persist();
    notifyListeners();
  }

  Future<void> setInToday(String id, bool value) async {
    final t = _tasks.cast<FocusTask?>().firstWhere((e) => e?.id == id, orElse: () => null);
    if (t == null) return;
    t.inToday = value;
    t.updatedAt = DateTime.now();
    await _persist();
    notifyListeners();
  }

  Future<void> planTodayAction() async {
    for (final t in _tasks) {
      t.inToday = false;
    }
    final planned = planToday(_tasks.where((t) => !t.completed).toList());
    for (final t in planned) {
      t.inToday = true;
      t.updatedAt = DateTime.now();
    }
    await _persist();
    notifyListeners();
  }

  Future<void> applySubtasks(String id, List<Subtask> subs) async {
    final t = _tasks.cast<FocusTask?>().firstWhere((e) => e?.id == id, orElse: () => null);
    if (t == null) return;
    t.subtasks = subs;
    t.updatedAt = DateTime.now();
    await _persist();
    notifyListeners();
  }

  Future<void> deleteTask(String id) async {
    _tasks.removeWhere((t) => t.id == id);
    await _persist();
    notifyListeners();
  }

  /// 规则引擎：截止近 > 高优 > 短任务
  List<FocusTask> planToday(List<FocusTask> open) {
    final now = DateTime.now();
    final scored = open.map((t) {
      var score = 0.0;
      if (t.dueAt != null) {
        final days = t.dueAt!.difference(now).inHours / 24.0;
        if (days <= 0) {
          score += 100;
        } else if (days <= 1) {
          score += 80;
        } else if (days <= 3) {
          score += 40;
        }
      }
      score += switch (t.priority) {
        TaskPriority.high => 50,
        TaskPriority.medium => 25,
        TaskPriority.low => 10,
        TaskPriority.none => 0,
      };
      final est = t.estimateMinutes ?? 30;
      if (est <= 25) score += 15;
      return MapEntry(t, score);
    }).toList()
      ..sort((a, b) => b.value.compareTo(a.value));
    return scored.take(5).map((e) => e.key).toList();
  }

  bool _isSameDay(DateTime a, DateTime b) =>
      a.year == b.year && a.month == b.month && a.day == b.day;
}
