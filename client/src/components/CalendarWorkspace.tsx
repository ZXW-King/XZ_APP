import type { ReactNode } from 'react';

interface CalendarWorkspaceProps {
  main: ReactNode;
  rail: ReactNode;
}

export function CalendarWorkspace({ main, rail }: CalendarWorkspaceProps) {
  return (
    <section className="calendar-workspace">
      <section className="main-panel calendar-main">{main}</section>
      <aside className="attention-panel calendar-rail">{rail}</aside>
    </section>
  );
}
