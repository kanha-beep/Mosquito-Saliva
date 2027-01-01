'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const initialMosquito = { x: 64, y: 27, rotate: -7 };

function BedCharacter() {
  return (
    <svg className="bed-character" viewBox="0 0 310 158" aria-label="sleeping character in bed">
      <g stroke="#0d0b10" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
        <path fill="#5c5b64" d="M57 63 264 82l28 20-4 39-211-18-23-21Z" />
        <path fill="#74727b" d="m264 82 28 20-4 39-25 12-2-47Z" />
        <path fill="#24242d" d="M59 62 35 77v62M35 139h17M56 63v72" />
        <path fill="#1f2930" d="M73 69c17-12 43-10 57 4l-8 68-45-4-18-32Z" />
        <path fill="#919098" d="M124 82c35-3 64 7 80 23l-18 24-69-3Z" />
        <path fill="none" d="m145 89 32 22-23 15m23-15 43 14" />
        <path fill="#353741" d="M48 79 85 61l48 8-36 24Z" />
        <path fill="#111217" d="M50 77 82 62l41 8-32 17Z" />
      </g>
      <g transform="translate(72 41) rotate(-6)">
        <path fill="#c58d64" stroke="#121017" strokeWidth="5" d="M18 20c3-16 27-23 45-13 14 8 16 29 4 43-10 11-32 12-43 1C15 43 14 30 18 20Z" />
        <path fill="#6b3f2f" stroke="#121017" strokeWidth="5" d="M18 20C18 3 35-2 50 1c13 2 20 10 20 17l-12 1-8-9-14 11Z" />
        <g fill="none" stroke="#111217" strokeWidth="4"><circle cx="34" cy="25" r="9"/><circle cx="57" cy="25" r="9"/><path d="M43 25h6m-4 12c6 5 12 5 17 0" /></g>
        <path fill="#f0eceb" stroke="#121017" strokeWidth="3" d="M45 41c6 5 12 5 16 0-2 11-12 13-16 0Z" />
      </g>
    </svg>
  );
}

function Mosquito({ style }) {
  return (
    <div className="mosquito" style={style} aria-label="mosquito">
      <svg viewBox="0 0 80 58"><g stroke="#101018" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="39" cy="32" rx="14" ry="9" fill="#e62e3b" />
        <ellipse cx="57" cy="28" rx="8" ry="8" fill="#181820" /><circle cx="59" cy="26" r="2" fill="#fff" stroke="none" />
        <path d="m62 25 14-7m-13 10 17 2M28 27 11 13m19 13L9 26m25 13-14 13m21-11 7 14m-2-23 15 12" fill="none" />
        <path d="M34 25C16 0 5 8 17 27M47 23C54 0 70 8 57 26" fill="#d9edf1" fillOpacity=".8" />
      </g></svg>
    </div>
  );
}

export default function Home() {
  const arenaRef = useRef(null);
  const [score, setScore] = useState(40);
  const [paused, setPaused] = useState(false);
  const [mosquito, setMosquito] = useState(initialMosquito);
  const [aim, setAim] = useState(null);
  const [hitFlash, setHitFlash] = useState(false);

  const moveMosquito = useCallback(() => {
    const x = 16 + Math.random() * 68;
    const y = 20 + Math.random() * 43;
    setMosquito({ x, y, rotate: -24 + Math.random() * 48 });
  }, []);

  const strike = (event) => {
    if (paused || !arenaRef.current) return;
    const rect = arenaRef.current.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setAim({ x, y });
    if (Math.abs(x - mosquito.x) < 13 && Math.abs(y - mosquito.y) < 13) {
      setScore((value) => value + 1);
      setHitFlash(true);
      window.setTimeout(() => setHitFlash(false), 170);
      window.setTimeout(moveMosquito, 130);
    }
  };

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(moveMosquito, 5000);
    return () => window.clearInterval(timer);
  }, [moveMosquito, paused]);

  return (
    <main className={`game-shell ${paused ? 'is-paused' : ''}`} ref={arenaRef} onPointerDown={strike}>
      <button className="round-button close-button" aria-label="Close">×</button>
      <button className="round-button pause-button" aria-label={paused ? 'Resume' : 'Pause'} onPointerDown={(event) => { event.stopPropagation(); setPaused((value) => !value); }}>
        {paused ? <span className="play-icon">▶</span> : <span className="pause-icon"><i /><i /></span>}
      </button>
      <section className="scoreboard" aria-live="polite"><div className="score">{score}</div><div className="score-label">TOTAL KILLS</div></section>
      <div className="hairline" />
      {!paused && <Mosquito style={{ left: `${mosquito.x}%`, top: `${mosquito.y}%`, transform: `translate(-50%, -50%) rotate(${mosquito.rotate}deg)` }} />}
      {aim && !paused && <div className={`aim-line ${hitFlash ? 'hit' : ''}`} style={{ '--x': `${aim.x}%`, '--y': `${aim.y}%` }} />}
      <div className="character-wrap"><BedCharacter /></div>
      {paused && <div className="paused-label">PAUSED</div>}
    </main>
  );
}
