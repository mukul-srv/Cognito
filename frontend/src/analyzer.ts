// Browser port of backend/analyzer.py: the file never leaves the device.
const REQUIRED_COLUMNS = ['Topic', 'Correct', 'Time_Taken'];
export const WEAK_ACCURACY = 0.6;
export const SLOW_SECONDS = 80;

export interface TopicStat {
  topic: string;
  total: number;
  accuracy: number;
  averageTime: number;
  weak: boolean;
}

export const isTopicStats = (value: unknown): value is TopicStat[] => Array.isArray(value) && value.every((item) =>
  typeof item?.topic === 'string' && typeof item.weak === 'boolean' &&
  [item.total, item.accuracy, item.averageTime].every(Number.isFinite));

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  const source = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quoted) {
      if (char !== '"') field += char;
      else if (source[i + 1] === '"') { field += '"'; i += 1; }
      else quoted = false;
    } else if (char === '"' && field === '') quoted = true;
    else if (char === ',') { row.push(field); field = ''; }
    else if (char === '\n' || char === '\r') {
      if (char === '\r' && source[i + 1] === '\n') i += 1;
      rows.push([...row, field]);
      row = [];
      field = '';
    } else field += char;
  }
  if (field !== '' || row.length) rows.push([...row, field]);
  return rows.filter((cells) => cells.some((cell) => cell.trim() !== ''));
}

const toNumber = (value = '') => (value.trim() ? Number(value) : NaN);

export function analyzeCsv(text: string): TopicStat[] {
  const [header = [], ...rows] = parseCsv(text);
  const columns = REQUIRED_COLUMNS.map((name) => header.indexOf(name));
  const missing = REQUIRED_COLUMNS.filter((_, i) => columns[i] < 0);
  if (missing.length) throw new Error(`CSV is missing required columns: ${missing.join(', ')}`);

  const topics = new Map<string, { total: number; correct: number; time: number }>();
  for (const cells of rows) {
    const topic = cells[columns[0]]?.trim();
    const correct = toNumber(cells[columns[1]]);
    const time = toNumber(cells[columns[2]]);
    if (!topic || (correct !== 0 && correct !== 1) || !Number.isFinite(time) || time < 0) continue;
    const stat = topics.get(topic) ?? { total: 0, correct: 0, time: 0 };
    topics.set(topic, { total: stat.total + 1, correct: stat.correct + correct, time: stat.time + time });
  }
  if (!topics.size) throw new Error('CSV contains no valid rows. Correct must be 0 or 1 and Time_Taken must be non-negative.');

  return [...topics].sort(([a], [b]) => (a < b ? -1 : 1)).map(([topic, stat]) => {
    const accuracy = stat.correct / stat.total;
    const averageTime = stat.time / stat.total;
    return { topic, total: stat.total, accuracy, averageTime, weak: accuracy < WEAK_ACCURACY && averageTime > SLOW_SECONDS };
  });
}
