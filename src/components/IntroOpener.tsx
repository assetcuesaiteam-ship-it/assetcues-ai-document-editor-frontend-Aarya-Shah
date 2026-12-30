import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface IntroOpenerProps {
  /** Increment to force replay from inside the app */
  replayTrigger: number;
}

/**
 * Full-screen responsive AssetCues intro opener.
 * Plays `/assetcues-opener-mobile.mp4` on portrait screens and
 * `/assetcues-opener-laptop.mp4` on landscape screens.
 * Matches the curtain-wipe transition, #211f5c → #e3ebfd backdrop shift,
 * audio fade-out, Escape/Skip controls, and sessionStorage once-per-visit rule.
 */
export const IntroOpener: React.FC<IntroOpenerProps> = ({ replayTrigger }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const doneRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [liteBg, setLiteBg] = useState(false);
  const [closing, setClosing] = useState(false);
  const [muted, setMuted] = useState(true);
  const [src, setSrc] = useState('');

  const clearFallbackTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const closeOpener = useCallback((immediate = false) => {
    if (doneRef.current) return;
    doneRef.current = true;
    clearFallbackTimer();

    try {
      sessionStorage.setItem('acx_intro_seen', '1');
    } catch {
      // ignore storage errors
    }

    const v = videoRef.current;
    if (v && !v.muted && v.volume > 0) {
      const startVol = v.volume;
      const t0 = performance.now();
      const fade = () => {
        const k = Math.min(1, (performance.now() - t0) / 400);
        if (videoRef.current) videoRef.current.volume = startVol * (1 - k);
        if (k < 1) requestAnimationFrame(fade);
      };
      requestAnimationFrame(fade);
    }

    if (immediate) {
      if (v) v.pause();
      setVisible(false);
      setClosing(false);
      setPlaying(false);
      return;
    }

    setClosing(true);
    window.setTimeout(() => {
      if (videoRef.current) videoRef.current.pause();
      setVisible(false);
      setClosing(false);
      setPlaying(false);
    }, 800);
  }, []);

  const startOpener = useCallback((force = false) => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!force && prefersReduced) return;

    if (!force) {
      try {
        if (sessionStorage.getItem('acx_intro_seen') === '1') return;
      } catch {
        // continue
      }
    }

    doneRef.current = false;
    setClosing(false);
    setPlaying(false);
    setLiteBg(false);
    setSrc(
      window.innerHeight > window.innerWidth
        ? '/assetcues-opener-mobile.mp4'
        : '/assetcues-opener-laptop.mp4'
    );
    setVisible(true);

    // Safety fallback: never block the app if video fails to start within 4s
    clearFallbackTimer();
    timerRef.current = window.setTimeout(() => closeOpener(false), 4000);
  }, [closeOpener]);

  // Initial mount once-per-visit check
  useEffect(() => {
    startOpener(false);
    return () => clearFallbackTimer();
  }, [startOpener]);

  // Manual replay trigger from IconRail
  useEffect(() => {
    if (replayTrigger > 0) {
      startOpener(true);
    }
  }, [replayTrigger, startOpener]);

  // Start playback once visible & src set
  useEffect(() => {
    if (!visible || !src || !videoRef.current) return;
    const v = videoRef.current;
    v.src = src;
    v.volume = 1;
    v.muted = false;
    setMuted(false);

    const playPromise = v.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err: any) => {
        if (doneRef.current) return;
        if (err && err.name === 'NotAllowedError') {
          v.muted = true;
          setMuted(true);
          v.play().catch(() => closeOpener(true));
        }
      });
    }
  }, [visible, src, closeOpener]);

  // Escape key to skip
  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeOpener(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [visible, closeOpener]);

  const toggleSound = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.muted) {
      v.muted = false;
      v.volume = 1;
      if (v.currentTime < 7) v.currentTime = 0;
      setLiteBg(false);
      setMuted(false);
      v.play().catch(() => {
        v.muted = true;
        setMuted(true);
        v.play().catch(() => {});
      });
    } else {
      v.muted = true;
      setMuted(true);
    }
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="AssetCues introduction"
      className="fixed inset-0 z-[9999] overflow-hidden select-none"
      style={{
        backgroundColor: liteBg ? '#e3ebfd' : '#211f5c',
        clipPath: closing ? 'inset(0 0 100% 0)' : 'inset(0 0 0 0)',
        transition: closing
          ? 'clip-path 0.75s cubic-bezier(0.76, 0, 0.18, 1)'
          : 'background-color 0.25s ease',
      }}
    >
      <video
        ref={videoRef}
        playsInline
        preload="auto"
        disablePictureInPicture
        aria-hidden="true"
        onPlaying={() => {
          clearFallbackTimer();
          setPlaying(true);
        }}
        onTimeUpdate={(e) => {
          setLiteBg(e.currentTarget.currentTime > 5);
        }}
        onWaiting={() => {
          clearFallbackTimer();
          timerRef.current = window.setTimeout(() => closeOpener(false), 4000);
        }}
        onEnded={() => closeOpener(false)}
        onError={() => closeOpener(true)}
        className="absolute inset-0 w-full h-full object-cover md:object-cover transition-opacity duration-150"
        style={{ opacity: playing ? 1 : 0 }}
      />

      {/* Bottom-right controls matching assetcues-opener.html */}
      <div
        className="absolute flex items-center gap-2.5"
        style={{
          right: 'max(24px, env(safe-area-inset-right))',
          bottom: 'max(24px, env(safe-area-inset-bottom))',
        }}
      >
        <button
          type="button"
          onClick={toggleSound}
          className="h-12 px-5 inline-flex items-center gap-2.5 rounded-md bg-[#17103f] hover:bg-[#2c2169] active:scale-[0.97] text-white text-[15px] font-semibold transition-all focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#ff5a24] focus-visible:outline-offset-2 shadow-lg"
        >
          {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          <span>{muted ? 'Sound on' : 'Sound off'}</span>
        </button>
        <button
          type="button"
          onClick={() => closeOpener(false)}
          className="h-12 px-5 inline-flex items-center rounded-md bg-[#17103f] hover:bg-[#2c2169] active:scale-[0.97] text-white text-[15px] font-semibold transition-all focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#ff5a24] focus-visible:outline-offset-2 shadow-lg"
        >
          Skip intro
        </button>
      </div>
    </div>
  );
};
