/**
 * Single chronological source for the Journey timeline (newest first).
 * Kept strictly to place, designation(s), location, dates, and public degree info —
 * continuous tenure at a company stays in a single block with role progression inside.
 */

export type TimelineKind = 'work' | 'school';

export interface TimelineRole {
  id: string;
  /** 'YYYY' or 'YYYY-MM' */
  start: string;
  /** 'YYYY-MM' when role has ended; omitted when active. */
  end?: string;
  /** Human-readable date range for this designation. */
  dateLabel: string;
  /** True when currently active. */
  ongoing?: boolean;
  /** Designation title. */
  title: string;
}

export interface TimelineEvent {
  id: string;
  kind: TimelineKind;
  /** 'YYYY' or 'YYYY-MM' (used for grouping and ordering). */
  start: string;
  /** 'YYYY-MM' when ended; omitted when active. */
  end?: string;
  /** Sticky rail label (e.g. '2024–' or '2023'). */
  yearLabel: string;
  /** Human-readable date range shown on the card. */
  dateLabel: string;
  /** True when tenure at this place is currently active. */
  ongoing?: boolean;
  /** Designation or degree title (used for single-role entries). */
  title: string;
  /** Optional concise public detail (e.g., CGPA / minor). */
  detail?: string;
  /** Company or institution. */
  place: string;
  /** Optional location label. */
  location?: string;
  /** Optional multi-role progression inside the same company block (newest first). */
  roles?: TimelineRole[];
}

export const timelineKindLabels: Record<TimelineKind, string> = {
  work: 'Work',
  school: 'Education',
};

export const timeline: TimelineEvent[] = [
  {
    id: 'fractal-analytics',
    kind: 'work',
    start: '2024-06',
    yearLabel: '2024–',
    dateLabel: 'Jun 2024 – Present',
    ongoing: true,
    title: 'Senior AI Research Engineer',
    place: 'Fractal Analytics',
    location: 'India',
    roles: [
      {
        id: 'senior-ai-rd-engineer',
        start: '2027-01',
        dateLabel: 'Jan 2027 – Present',
        ongoing: true,
        title: 'Senior AI Research Engineer',
      },
      {
        id: 'ai-research-engineer',
        start: '2024-06',
        end: '2026-12',
        dateLabel: 'Jun 2024 – Dec 2026',
        title: 'AI Research Engineer',
      },
    ],
  },
  {
    id: 'sony-xr-intern',
    kind: 'work',
    start: '2023-05',
    end: '2023-07',
    yearLabel: '2023',
    dateLabel: 'May – Jul 2023',
    title: 'AI Research Intern, XR',
    place: 'Sony Group Corporation, Japan',
    location: 'Japan',
  },
  {
    id: 'iit-bombay',
    kind: 'school',
    start: '2020-11',
    end: '2024-05',
    yearLabel: '2020',
    dateLabel: 'Nov 2020 – May 2024',
    title: 'B.Tech., Mechanical Engineering · Minor in CS & AI',
    detail: 'CGPA 9.28/10 · CS & AI Minor 9.40/10',
    place: 'IIT Bombay',
    location: 'Mumbai, India',
  },
];

export function timelineYear(e: TimelineEvent): number {
  return Number(e.start.slice(0, 4));
}

export function timelineByYear(): { yearLabel: string; events: TimelineEvent[] }[] {
  const groups: { yearLabel: string; events: TimelineEvent[] }[] = [];
  for (const e of timeline) {
    const last = groups[groups.length - 1];
    if (last && last.yearLabel === e.yearLabel) last.events.push(e);
    else groups.push({ yearLabel: e.yearLabel, events: [e] });
  }
  return groups;
}
