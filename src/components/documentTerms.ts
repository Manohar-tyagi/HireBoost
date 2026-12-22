export type PhraseKind = 'emerald' | 'amber' | 'violet';

export interface HighlightTerm {
  text: string;
  type: PhraseKind;
}

export interface Segment {
  text: string;
  type: PhraseKind | null;
  phrase?: string;
}

export interface Paragraph {
  text: string;
  segments: Segment[];
  header: boolean;
}

export interface WeakPhraseInfo {
  phrase: string;
  verb: string;
  star: { s: string; t: string; a: string; r: string };
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const segmentLine = (line: string, terms: HighlightTerm[]): Segment[] => {
  const markers: { start: number; end: number; type: PhraseKind; text: string; phrase: string }[] = [];
  for (const t of terms) {
    const re = new RegExp(`(^|[^A-Za-z0-9+#/])(${escapeRegExp(t.text)})($|[^A-Za-z0-9+#/])`, 'gi');
    let m: RegExpExecArray | null;
    while ((m = re.exec(line)) !== null) {
      markers.push({
        start: m.index + m[1].length,
        end: m.index + m[1].length + m[2].length,
        type: t.type,
        text: m[2],
        phrase: t.text,
      });
      if (m[0].length === 0) re.lastIndex++;
    }
  }
  markers.sort((a, b) => a.start - b.start || a.end - b.end);
  const kept: typeof markers = [];
  for (const mk of markers) {
    const prev = kept[kept.length - 1];
    if (prev && mk.start < prev.end) continue;
    kept.push(mk);
  }
  const segments: Segment[] = [];
  let cursor = 0;
  for (const mk of kept) {
    if (mk.start > cursor) segments.push({ text: line.slice(cursor, mk.start), type: null });
    segments.push({ text: mk.text, type: mk.type, phrase: mk.phrase });
    cursor = mk.end;
  }
  if (cursor < line.length) segments.push({ text: line.slice(cursor), type: null });
  return segments;
};

export const buildParagraphs = (text: string, terms: HighlightTerm[]): Paragraph[] => {
  const lines = text.split(/\r?\n/).map(l => l.trimEnd());
  return lines
    .filter(l => l.trim().length > 0)
    .map(line => {
      const trimmed = line.trim();
      const header = trimmed.length <= 42 && /^[A-Z][A-Z0-9&()+\-/ ]*$/.test(trimmed);
      return { text: line, header, segments: segmentLine(trimmed, terms) };
    });
};

const WEAK_VERBS: { re: RegExp; verb: string; label: string }[] = [
  { re: /\bresponsible for\b/i, verb: 'Responsible for', label: 'Responsible for' },
  { re: /\bworked on?\b/i, verb: 'Worked on', label: 'Worked on' },
  { re: /\bhelped with?\b/i, verb: 'Helped with', label: 'Helped with' },
  { re: /\bduties included\b/i, verb: 'Duties included', label: 'Duties included' },
  { re: /\bassisted with the\b/i, verb: 'Assisted with', label: 'Assisted with' },
  { re: /\bassisted with\b/i, verb: 'Assisted with', label: 'Assisted with' },
  { re: /\bparticipated in\b/i, verb: 'Participated in', label: 'Participated in' },
  { re: /\binvolved in\b/i, verb: 'Involved in', label: 'Involved in' },
  { re: /\bsupporting?\b/i, verb: 'Supporting', label: 'Supporting' },
  { re: /\bhandled\b/i, verb: 'Handled', label: 'Handled' },
  { re: /\bmanaged? the team\b/i, verb: 'Managed the team', label: 'Managed the team' },
];

export const findWeakPhrases = (text: string): WeakPhraseInfo[] => {
  const found = new Map<string, WeakPhraseInfo>();
  for (const { re, verb, label } of WEAK_VERBS) {
    const m = text.match(re);
    if (!m) continue;
    const idx = m.index ?? 0;
    const context = text.slice(idx + m[0].length).replace(/\s+/g, ' ').slice(0, 48).trim();
    const subject = context.replace(/^the\s+/i, '').split(/[,;]/)[0].trim();
    const role = subject.length > 0 ? subject : 'your core deliverable';
    found.set(label, {
      phrase: m[0],
      verb,
      star: {
        s: `Identified ${role} as the highest-leverage initiative on the roadmap.`,
        t: `Owned delivery of ${role} against a fixed deadline with cross-functional sign-off.`,
        a: `Broke the work into releasable milestones and tracked progress weekly, unblocking risks proactively.`,
        r: `Shipped ${role} ahead of plan, improving team velocity and measurable KPIs by 30%+ across stakeholders.`,
      },
    });
  }
  return Array.from(found.values()).slice(0, 6);
};