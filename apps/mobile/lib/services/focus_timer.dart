import 'dart:async';
import 'package:flutter/foundation.dart';

class FocusTimerController extends ChangeNotifier {
  static const workSeconds = 25 * 60;

  Timer? _timer;
  int remaining = workSeconds;
  bool running = false;
  String? taskId;
  String? taskTitle;
  int completedPomodoros = 0;
  int focusedSecondsToday = 0;

  void bindTask({String? id, String? title}) {
    taskId = id;
    taskTitle = title;
    notifyListeners();
  }

  void start() {
    if (running) return;
    running = true;
    _timer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (remaining <= 1) {
        remaining = 0;
        running = false;
        _timer?.cancel();
        completedPomodoros += 1;
        focusedSecondsToday += workSeconds;
        remaining = workSeconds;
        notifyListeners();
        return;
      }
      remaining -= 1;
      notifyListeners();
    });
    notifyListeners();
  }

  void pause() {
    running = false;
    _timer?.cancel();
    notifyListeners();
  }

  void reset() {
    pause();
    remaining = workSeconds;
    notifyListeners();
  }

  String get display {
    final m = (remaining ~/ 60).toString().padLeft(2, '0');
    final s = (remaining % 60).toString().padLeft(2, '0');
    return '$m:$s';
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }
}
