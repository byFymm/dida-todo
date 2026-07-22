enum TaskPriority { none, low, medium, high }

class FocusTask {
  FocusTask({
    required this.id,
    required this.title,
    this.notes = '',
    this.dueAt,
    this.priority = TaskPriority.none,
    this.completed = false,
    this.estimateMinutes,
    this.listId = 'inbox',
    this.inToday = false,
    List<Subtask>? subtasks,
    DateTime? createdAt,
    DateTime? updatedAt,
  })  : subtasks = subtasks ?? [],
        createdAt = createdAt ?? DateTime.now(),
        updatedAt = updatedAt ?? DateTime.now();

  final String id;
  String title;
  String notes;
  DateTime? dueAt;
  TaskPriority priority;
  bool completed;
  int? estimateMinutes;
  String listId;
  bool inToday;
  List<Subtask> subtasks;
  DateTime createdAt;
  DateTime updatedAt;

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'notes': notes,
        'dueAt': dueAt?.toIso8601String(),
        'priority': priority.name,
        'completed': completed,
        'estimateMinutes': estimateMinutes,
        'listId': listId,
        'inToday': inToday,
        'subtasks': subtasks.map((e) => e.toJson()).toList(),
        'createdAt': createdAt.toIso8601String(),
        'updatedAt': updatedAt.toIso8601String(),
      };

  factory FocusTask.fromJson(Map<String, dynamic> j) => FocusTask(
        id: j['id'] as String,
        title: j['title'] as String,
        notes: (j['notes'] as String?) ?? '',
        dueAt: j['dueAt'] != null ? DateTime.tryParse(j['dueAt'] as String) : null,
        priority: TaskPriority.values.firstWhere(
          (e) => e.name == j['priority'],
          orElse: () => TaskPriority.none,
        ),
        completed: (j['completed'] as bool?) ?? false,
        estimateMinutes: j['estimateMinutes'] as int?,
        listId: (j['listId'] as String?) ?? 'inbox',
        inToday: (j['inToday'] as bool?) ?? false,
        subtasks: ((j['subtasks'] as List?) ?? [])
            .map((e) => Subtask.fromJson(Map<String, dynamic>.from(e as Map)))
            .toList(),
        createdAt: DateTime.tryParse(j['createdAt'] as String? ?? '') ?? DateTime.now(),
        updatedAt: DateTime.tryParse(j['updatedAt'] as String? ?? '') ?? DateTime.now(),
      );
}

class Subtask {
  Subtask({
    required this.id,
    required this.title,
    this.completed = false,
    this.estimateMinutes,
  });

  final String id;
  String title;
  bool completed;
  int? estimateMinutes;

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'completed': completed,
        'estimateMinutes': estimateMinutes,
      };

  factory Subtask.fromJson(Map<String, dynamic> j) => Subtask(
        id: j['id'] as String,
        title: j['title'] as String,
        completed: (j['completed'] as bool?) ?? false,
        estimateMinutes: j['estimateMinutes'] as int?,
      );
}
