export interface DecomposeStep {
  title: string;
  estimateMinutes: number;
}

/** 无 LLM 时的启发式拆解，保证离线/零配置可演示 */
export function heuristicDecompose(
  title: string,
  _notes: string,
  mode: 'normal' | 'finer' | 'coarser',
): DecomposeStep[] {
  const base = title.replace(/[。！？.!?]/g, '').trim() || '未命名任务';

  let steps: DecomposeStep[] = [
    { title: `澄清「${base}」的完成标准`, estimateMinutes: 10 },
    { title: `收集与「${base}」相关的材料/信息`, estimateMinutes: 25 },
    { title: `列出关键步骤并排优先级`, estimateMinutes: 15 },
    { title: `完成「${base}」的第一块可交付`, estimateMinutes: 25 },
    { title: `检查结果并记下遗留项`, estimateMinutes: 10 },
  ];

  if (mode === 'finer') {
    steps = steps.flatMap((s) => [
      { title: `${s.title}（准备）`, estimateMinutes: 10 },
      { title: `${s.title}（执行）`, estimateMinutes: s.estimateMinutes },
    ]);
  }
  if (mode === 'coarser') {
    steps = [
      { title: `准备：${base}`, estimateMinutes: 25 },
      { title: `执行：${base}`, estimateMinutes: 50 },
      { title: `收尾：${base}`, estimateMinutes: 15 },
    ];
  }

  return steps.slice(0, mode === 'finer' ? 9 : 7);
}

export async function decomposeTask(
  title: string,
  notes: string,
  mode: 'normal' | 'finer' | 'coarser',
): Promise<DecomposeStep[]> {
  const apiKey = process.env.LLM_API_KEY;
  const base = process.env.LLM_API_BASE || 'https://api.openai.com/v1';
  const model = process.env.LLM_MODEL || 'gpt-4o-mini';

  if (!apiKey) {
    return heuristicDecompose(title, notes, mode);
  }

  const system = `你是中文个人效率助手。把用户任务拆成 3-7 个可在约 25 分钟内启动的子步骤。
只输出 JSON 数组：[{"title":"...","estimateMinutes":25}]，不要 markdown。
mode=${mode}：finer 更细，coarser 更粗。`;

  const resp = await fetch(`${base.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: `任务：${title}\n备注：${notes || '无'}` },
      ],
    }),
  });

  if (!resp.ok) {
    throw new Error(`LLM HTTP ${resp.status}`);
  }

  const data = (await resp.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = data.choices?.[0]?.message?.content || '';
  const match = content.match(/\[[\s\S]*\]/);
  if (!match) {
    return heuristicDecompose(title, notes, mode);
  }
  const parsed = JSON.parse(match[0]) as DecomposeStep[];
  if (!Array.isArray(parsed) || parsed.length === 0) {
    return heuristicDecompose(title, notes, mode);
  }
  return parsed.map((s) => ({
    title: String(s.title),
    estimateMinutes: Number(s.estimateMinutes) || 25,
  }));
}
