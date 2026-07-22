import '../models/task.dart';

class NlpResult {
  NlpResult({
    required this.title,
    this.dueAt,
    this.priority = TaskPriority.none,
    this.estimateMinutes,
  });

  final String title;
  final DateTime? dueAt;
  final TaskPriority priority;
  final int? estimateMinutes;
}

/// 轻量中文 NLP（本地规则）
class NlpParser {
  static NlpResult parse(String raw) {
    var text = raw.trim();
    TaskPriority priority = TaskPriority.none;
    DateTime? due;
    int? estimate;

    if (RegExp(r'高优|紧急|重要且紧急|P0|p0').hasMatch(text)) {
      priority = TaskPriority.high;
      text = text.replaceAll(RegExp(r'高优|紧急|重要且紧急|P0|p0'), ' ');
    } else if (RegExp(r'中优|P1|p1').hasMatch(text)) {
      priority = TaskPriority.medium;
      text = text.replaceAll(RegExp(r'中优|P1|p1'), ' ');
    } else if (RegExp(r'低优|P2|p2').hasMatch(text)) {
      priority = TaskPriority.low;
      text = text.replaceAll(RegExp(r'低优|P2|p2'), ' ');
    }

    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);

    if (text.contains('今天') || text.contains('今日')) {
      due = today.add(const Duration(hours: 18));
      text = text.replaceAll(RegExp(r'今天|今日'), ' ');
    } else if (text.contains('明天') || text.contains('明日')) {
      due = today.add(const Duration(days: 1, hours: 18));
      text = text.replaceAll(RegExp(r'明天|明日'), ' ');
    } else if (text.contains('后天')) {
      due = today.add(const Duration(days: 2, hours: 18));
      text = text.replaceAll('后天', ' ');
    } else {
      final weekdays = {
        '周一': DateTime.monday,
        '周二': DateTime.tuesday,
        '周三': DateTime.wednesday,
        '周四': DateTime.thursday,
        '周五': DateTime.friday,
        '周六': DateTime.saturday,
        '周日': DateTime.sunday,
        '周天': DateTime.sunday,
      };
      for (final e in weekdays.entries) {
        if (text.contains(e.key)) {
          due = _nextWeekday(today, e.value).add(const Duration(hours: 18));
          text = text.replaceAll(e.key, ' ');
          break;
        }
      }
    }

    // 本周五前 → 当周或下周周五
    final fri = RegExp(r'本周五前|周五前');
    if (fri.hasMatch(text)) {
      due = _nextWeekday(today, DateTime.friday).add(const Duration(hours: 18));
      text = text.replaceAll(fri, ' ');
    }

    final md = RegExp(r'(\d{1,2})月(\d{1,2})日').firstMatch(text);
    if (md != null) {
      final m = int.parse(md.group(1)!);
      final d = int.parse(md.group(2)!);
      due = DateTime(now.year, m, d, 18);
      if (due.isBefore(today)) due = DateTime(now.year + 1, m, d, 18);
      text = text.replaceAll(md.group(0)!, ' ');
    }

    final hm = RegExp(r'(\d{1,2})点(\d{0,2})|(\d{1,2}):(\d{2})').firstMatch(raw);
    if (hm != null && due != null) {
      int hour;
      int minute = 0;
      if (hm.group(1) != null) {
        hour = int.parse(hm.group(1)!);
        minute = hm.group(2)!.isEmpty ? 0 : int.parse(hm.group(2)!);
      } else {
        hour = int.parse(hm.group(3)!);
        minute = int.parse(hm.group(4)!);
      }
      due = DateTime(due.year, due.month, due.day, hour, minute);
      text = text.replaceAll(hm.group(0)!, ' ');
    }

    final est = RegExp(r'(\d+)\s*分钟').firstMatch(text);
    if (est != null) {
      estimate = int.parse(est.group(1)!);
      text = text.replaceAll(est.group(0)!, ' ');
    }

    final title = text.replaceAll(RegExp(r'\s+'), ' ').trim();
    return NlpResult(
      title: title.isEmpty ? raw.trim() : title,
      dueAt: due,
      priority: priority,
      estimateMinutes: estimate,
    );
  }

  static DateTime _nextWeekday(DateTime from, int weekday) {
    var d = from;
    for (var i = 0; i < 8; i++) {
      if (d.weekday == weekday && !d.isBefore(from)) return d;
      d = d.add(const Duration(days: 1));
    }
    return from;
  }
}
