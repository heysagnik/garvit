'use client';

import { useEffect, useState } from 'react';

const NAMES = ['Intro', 'Performance', 'Frame', 'Service', 'Record', 'Photos'];

// Vertical scroll distance of the rail, one screen per chapter.
const step = () => {
  const rail = document.querySelector('.rail');
  return (rail.offsetHeight - rail.firstElementChild.offsetHeight) / (NAMES.length - 1);
};

// Turns vertical scrolling into sideways movement and draws the progress bar.
export default function Chapters() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const track = document.querySelector('.track');
    const panels = [...track.children];
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      const p = Math.max(0, Math.min(NAMES.length - 1, window.scrollY / step()));
      track.style.setProperty('--p', still.matches ? Math.round(p) : p);
      const now = Math.round(p);
      panels.forEach((panel, i) => (panel.inert = i !== now));
      setActive(now);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <nav className="progress" aria-label="Chapters">
      {NAMES.map((name, i) => (
        <button key={name} type="button" aria-label={name} title={name} aria-current={i === active || undefined}
          onClick={() => window.scrollTo({ top: i * step(), behavior: 'smooth' })} />
      ))}
    </nav>
  );
}
