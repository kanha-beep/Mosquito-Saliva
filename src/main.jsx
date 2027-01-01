import React, { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const initialMosquito = { x: 6, y: 27, rotate: 8 };
const API_URL = import.meta.env.VITE_API_URL || '';

function BedCharacter({ faceImage }) {
  return (
    <svg className="bed-character" viewBox="0 0 310 158">
      <g
        stroke="#0d0b10"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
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
        <path
          fill="#c58d64"
          stroke="#121017"
          strokeWidth="5"
          d="M18 20c3-16 27-23 45-13 14 8 16 29 4 43-10 11-32 12-43 1C15 43 14 30 18 20Z"
        />
        <path
          fill="#6b3f2f"
          stroke="#121017"
          strokeWidth="5"
          d="M18 20C18 3 35-2 50 1c13 2 20 10 20 17l-12 1-8-9-14 11Z"
        />
        <g fill="none" stroke="#111217" strokeWidth="4">
          <circle cx="34" cy="25" r="9" />
          <circle cx="57" cy="25" r="9" />
          <path d="M43 25h6m-4 12c6 5 12 5 17 0" />
        </g>
        <path
          className="open-mouth"
          fill="#21121b"
          stroke="#121017"
          strokeWidth="3"
          d="M43 40c7 4 15 4 20 0 1 12-4 19-11 19-7 0-11-7-9-19Z"
        />
        <path className="mouth-teeth" fill="#f0eceb" stroke="none" d="M45 42c5 3 11 3 16 0v6H45Z" />
        <path className="tongue" fill="#e86f7d" stroke="#121017" strokeWidth="2" d="M47 54c4-5 11-5 15 0 0 7-3 10-8 10s-8-3-7-10Z" />
        <path className="tongue-shine" d="M53 57c2-2 4-2 6 0" fill="none" stroke="#ffb7bd" strokeWidth="1.5" strokeLinecap="round" />
        <circle className="saliva saliva-one" cx="63" cy="54" r="1.6" fill="#d9f8ff" stroke="#76cbd8" strokeWidth=".8" />
        <circle className="saliva saliva-two" cx="67" cy="59" r="1.1" fill="#d9f8ff" stroke="#76cbd8" strokeWidth=".7" />
      </g>
      {faceImage && <image href={faceImage} x="87" y="42" width="57" height="57" preserveAspectRatio="xMidYMid slice" clipPath="url(#uploaded-face)" />}
      <defs><clipPath id="uploaded-face"><circle cx="115" cy="69" r="26" /></clipPath></defs>
    </svg>
  );
}

function Mosquito({ style }) {
  return (
    <div className="mosquito" style={style}>
      <svg viewBox="0 0 80 58">
        <g
          stroke="#101018"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <ellipse cx="39" cy="32" rx="14" ry="9" fill="#e62e3b" />
          <ellipse cx="57" cy="28" rx="8" ry="8" fill="#181820" />
          <circle cx="59" cy="26" r="2" fill="#fff" stroke="none" />
          <path
            d="m62 25 14-7m-13 10 17 2M28 27 11 13m19 13L9 26m25 13-14 13m21-11 7 14m-2-23 15 12"
            fill="none"
          />
          <path
            d="M34 25C16 0 5 8 17 27M47 23C54 0 70 8 57 26"
            fill="#d9edf1"
            fillOpacity=".8"
          />
        </g>
      </svg>
    </div>
  );
}

function App() {
  const arenaRef = useRef(null);
  const projectileOriginRef = useRef(null);
  const [score, setScore] = useState(0);
  const [paused, setPaused] = useState(false);
  const [mosquito, setMosquito] = useState(initialMosquito);
  const [aim, setAim] = useState({ x: 50, y: 0 });
  const [projectileOrigin, setProjectileOrigin] = useState({ x: 50, y: 73 });
  const [hitFlash, setHitFlash] = useState(false);
  const [faceImage, setFaceImage] = useState(null);
  const [mosquitoAlive, setMosquitoAlive] = useState(true);
  const [deathMark, setDeathMark] = useState(null);
  const [shotActive, setShotActive] = useState(false);
  const [aimingActive, setAimingActive] = useState(false);
  const [mosquitoSoundEnabled, setMosquitoSoundEnabled] = useState(false);
  const respawnScheduled = useRef(false);
  const aimingActiveRef = useRef(false);
  const aimRef = useRef(null);
  const mosquitoRef = useRef(mosquito);
  const scoreRef = useRef(score);
  const aliveRef = useRef(mosquitoAlive);
  const fireTimerRef = useRef(null);
  const faceInputRef = useRef(null);
  const mosquitoDirection = useRef(1);
  const mosquitoWaitUntil = useRef(0);
  useEffect(() => { mosquitoRef.current = mosquito; }, [mosquito]);
  useEffect(() => { scoreRef.current = score; }, [score]);
  useEffect(() => { aliveRef.current = mosquitoAlive; }, [mosquitoAlive]);
  const audioContextRef = useRef(null);
  const buzzRef = useRef(null);
  const spitAudioRef = useRef(null);
  useEffect(() => {
    const audio = new Audio('/audio/spit.mp3');
    audio.loop = false;
    audio.preload = 'auto';
    audio.volume = 0.16;
    audio.load();
    spitAudioRef.current = audio;
    return () => {
      audio.pause();
      audio.src = '';
      spitAudioRef.current = null;
    };
  }, []);
  const startBuzz = useCallback(() => {
    if (buzzRef.current) {
      if (audioContextRef.current?.state === 'suspended') audioContextRef.current.resume();
      return;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const context = new AudioContext();
    const oscillator = context.createOscillator();
    const modulator = context.createOscillator();
    const modulationGain = context.createGain();
    const gain = context.createGain();
    oscillator.type = 'sawtooth';
    oscillator.frequency.value = 170;
    modulator.type = 'sine';
    modulator.frequency.value = 31;
    modulationGain.gain.value = 24;
    gain.gain.value = 0.018;
    modulator.connect(modulationGain).connect(oscillator.frequency);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    modulator.start();
    audioContextRef.current = context;
    buzzRef.current = { oscillator, modulator, gain };
  }, []);
  const stopBuzz = useCallback(() => {
    if (spitAudioRef.current) {
      spitAudioRef.current.pause();
      spitAudioRef.current.currentTime = 0;
    }
    if (!buzzRef.current) return;
    buzzRef.current.gain.gain.setTargetAtTime(0, audioContextRef.current.currentTime, 0.04);
    buzzRef.current.oscillator.stop(audioContextRef.current.currentTime + 0.12);
    buzzRef.current.modulator.stop(audioContextRef.current.currentTime + 0.12);
    buzzRef.current = null;
  }, []);
  const stopBackgroundActivity = useCallback(() => {
    clearInterval(fireTimerRef.current);
    fireTimerRef.current = null;
    aimingActiveRef.current = false;
    setAimingActive(false);
    stopBuzz();
  }, [stopBuzz]);
  const getLaserState = useCallback((clientX, arenaRect) => {
    const originRect = projectileOriginRef.current?.getBoundingClientRect();
    if (!originRect) return null;
    const origin = {
      x: ((originRect.left + originRect.width / 2 - arenaRect.left) / arenaRect.width) * 100,
      y: ((originRect.top + originRect.height / 2 - arenaRect.top) / arenaRect.height) * 100,
    };
    const horizontal = Math.max(-0.5, Math.min(0.5, (clientX - arenaRect.left) / arenaRect.width - 0.5));
    const angle = horizontal * 100;
    const radians = angle * (Math.PI / 180);
    // Raise the saliva's maximum destination height without changing droplet size.
    const laserLength = Math.max(0, origin.y - 20);
    return {
      origin,
      target: {
        x: origin.x + Math.sin(radians) * laserLength,
        y: origin.y - Math.cos(radians) * laserLength,
      },
    };
  }, []);
  const moveMosquito = useCallback(
    () => setMosquito((current) => {
      if (Date.now() < mosquitoWaitUntil.current) return current;
      const nextX = current.x + 6.0;
      if (nextX >= 108) {
        if (!respawnScheduled.current) {
          respawnScheduled.current = true;
          aliveRef.current = false;
          setMosquitoAlive(false);
          setTimeout(() => {
            mosquitoDirection.current = 1;
            mosquitoWaitUntil.current = 0;
            setMosquito({ x: -8, y: 27, rotate: 8 });
            setMosquitoAlive(true);
            aliveRef.current = true;
            respawnScheduled.current = false;
          }, 3000);
        }
        return { ...current, x: 108 };
      }
      return { ...current, x: nextX, rotate: 8 };
    }),
    [],
  );
  const fireShot = useCallback(() => {
    const currentAim = aimRef.current;
    const currentMosquito = mosquitoRef.current;
    if (!currentAim) return;
    setShotActive(true);
    setTimeout(() => setShotActive(false), 420);
    if (!aliveRef.current || Math.abs(currentAim.x - currentMosquito.x) >= 13 || Math.abs(currentAim.y - currentMosquito.y) >= 13) return;
    const nextScore = scoreRef.current + 1;
    scoreRef.current = nextScore;
    aliveRef.current = false;
    setScore(nextScore);
    setMosquitoAlive(false);
    setDeathMark({ x: currentMosquito.x, y: currentMosquito.y });
    setTimeout(() => setDeathMark(null), 500);
    setTimeout(() => {
      mosquitoDirection.current = 1;
      mosquitoWaitUntil.current = 0;
      setMosquito({ x: 6, y: 27, rotate: 8 });
      setMosquitoAlive(true);
      aliveRef.current = true;
    }, 3000);
    if (API_URL) fetch(`${API_URL}/api/scores`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kills: nextScore, device: 'android' }) }).catch(() => {});
  }, []);
  const strike = (event) => {
    if (paused || !arenaRef.current) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    aimingActiveRef.current = true;
    setAimingActive(true);
    if (mosquitoSoundEnabled) startBuzz();
    const rect = arenaRef.current.getBoundingClientRect();
    const laser = getLaserState(event.clientX, rect);
    if (!laser) return;
    setProjectileOrigin(laser.origin);
    const nextAim = laser.target;
    aimRef.current = nextAim;
    setAim(nextAim);
    if (spitAudioRef.current) {
      spitAudioRef.current.pause();
      spitAudioRef.current.currentTime = 0;
      spitAudioRef.current.play().catch(() => {});
    }
    fireShot();
  };
  const rotateAim = (event) => {
    if (paused || !arenaRef.current || !aimingActiveRef.current) return;
    const rect = arenaRef.current.getBoundingClientRect();
    const laser = getLaserState(event.clientX, rect);
    if (!laser) return;
    const nextAim = laser.target;
    aimRef.current = nextAim;
    setAim(nextAim);
  };
  const handleFaceUpload = (event) => {
    const file = event.target.files?.[0];
    if (file) setFaceImage(URL.createObjectURL(file));
  };
  useEffect(() => {
    if (paused || !mosquitoAlive) return;
    const timer = setInterval(moveMosquito, 40);
    return () => clearInterval(timer);
  }, [moveMosquito, paused, mosquitoAlive]);
  useEffect(() => {
    const stopWhenHidden = () => {
      if (document.visibilityState !== "visible") stopBackgroundActivity();
    };

    document.addEventListener("visibilitychange", stopWhenHidden);
    window.addEventListener("pagehide", stopBackgroundActivity);
    window.addEventListener("blur", stopBackgroundActivity);
    return () => {
      document.removeEventListener("visibilitychange", stopWhenHidden);
      window.removeEventListener("pagehide", stopBackgroundActivity);
      window.removeEventListener("blur", stopBackgroundActivity);
    };
  }, [stopBackgroundActivity]);
  useEffect(() => () => stopBuzz(), [stopBuzz]);
  return (
    <main
      className={`game-shell ${paused ? "is-paused" : ""}`}
      ref={arenaRef}
      onPointerDown={strike}
      onPointerMove={rotateAim}
      onPointerUp={(event) => { event.currentTarget.releasePointerCapture?.(event.pointerId); clearInterval(fireTimerRef.current); fireTimerRef.current = null; }}
      onPointerCancel={() => { clearInterval(fireTimerRef.current); fireTimerRef.current = null; }}
    >
      <button className="round-button close-button" aria-label="Close">
        ×
      </button>
      <button
        className="round-button pause-button"
        aria-label={paused ? "Resume" : "Pause"}
        onPointerDown={(event) => {
          event.stopPropagation();
          setPaused((value) => !value);
        }}
      >
        {paused ? (
          <span className="play-icon">▶</span>
        ) : (
          <span className="pause-icon">
            <i />
            <i />
          </span>
        )}
      </button>
      <button className="round-button photo-button" aria-label="Upload face" onPointerDown={(event) => { event.stopPropagation(); faceInputRef.current?.click(); }}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h4l1.5-2h5L16 6h4v12H4Z" fill="none" stroke="currentColor" strokeWidth="1.8"/><circle cx="12" cy="12" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.8"/></svg>
      </button>
      <button
        className={`round-button sound-button ${mosquitoSoundEnabled ? "is-enabled" : ""}`}
        aria-label={mosquitoSoundEnabled ? "Disable mosquito sound" : "Enable mosquito sound"}
        onPointerDown={(event) => {
          event.stopPropagation();
          setMosquitoSoundEnabled((enabled) => {
            const nextEnabled = !enabled;
            if (nextEnabled && !paused) startBuzz();
            if (!nextEnabled) stopBuzz();
            return nextEnabled;
          });
        }}
      >
        {mosquitoSoundEnabled ? "🔊" : "🔇"}
      </button>
      <input ref={faceInputRef} className="hidden" type="file" accept="image/*" onChange={handleFaceUpload} />
      <section className="scoreboard">
        <div className="score">{score}</div>
        <div className="score-label">TOTAL KILLS</div>
      </section>
      <div className="hairline" />
      {!paused && mosquitoAlive && (
        <Mosquito
          style={{
            left: `${mosquito.x}%`,
            top: `${mosquito.y}%`,
            transform: `translate(-50%, -50%) rotate(${mosquito.rotate}deg)`,
          }}
        />
      )}{" "}
      {!paused && deathMark && <div className="mosquito-death" style={{ left: `${deathMark.x}%`, top: `${deathMark.y}%` }}>✦</div>}
      {aim && !paused && shotActive && (
        <svg className={`aim-layer ${hitFlash ? "hit" : ""} ${shotActive ? "shooting" : ""}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path
            className="saliva-thread"
            d={`M ${projectileOrigin.x} ${projectileOrigin.y} Q ${(projectileOrigin.x + aim.x) / 2} ${(projectileOrigin.y + aim.y) / 2 - 3} ${aim.x} ${aim.y}`}
          />
          <g className="saliva-stream">
            <image className="main-spit-image" href="/images/saliva-projectile.png" x="-8" y="-3.5" width="16" height="7" preserveAspectRatio="xMidYMid meet">
              <animateMotion path={`M ${projectileOrigin.x} ${projectileOrigin.y} Q ${(projectileOrigin.x + aim.x) / 2} ${(projectileOrigin.y + aim.y) / 2 - 3} ${aim.x} ${aim.y}`} dur=".42s" fill="freeze" rotate="auto" />
            </image>
          </g>
        </svg>
      )}
      <div className="character-wrap">
        <span ref={projectileOriginRef} className="projectile-origin" aria-hidden="true" />
        <BedCharacter faceImage={faceImage} />
      </div>
      {paused && <div className="paused-label">PAUSED</div>}
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
