// Small presentation helpers: stable colours derived from text.

export function hueFor(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) % 360;
  return h;
}

// Exposes a hue to CSS as --h so styles can derive colours from it.
export function hueStyle(text: string): React.CSSProperties {
  return { ["--h" as string]: hueFor(text) } as React.CSSProperties;
}

export function dueState(due?: string | null): "overdue" | "soon" | "ok" | null {
  if (!due) return null;
  const days = (new Date(due.slice(0, 10)).getTime() - Date.now()) / 86_400_000;
  if (days < -1) return "overdue";
  if (days < 2) return "soon";
  return "ok";
}
