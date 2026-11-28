import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Download,
  Maximize2,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { preloadReelImages } from '../motion/assets';
import { ShowreelAudioEngine } from '../motion/audioEngine';
import { exportShowreelVideo, triggerBlobDownload } from '../motion/exporter';
import { renderShowreelFrame } from '../motion/scenes';
import {
  ACCENT_PRESETS,
  clamp,
  DEFAULT_REEL_CONFIG,
  formatTimecode,
  getFrameNumber,
  getSceneAtTime,
  REEL_DURATION,
  REEL_SCENES,
  type ReelConfig,
} from '../motion/timeline';

interface ShowreelPlayerProps {
  onBackHome?: () => void;
}

export const ShowreelPlayer: React.FC<ShowreelPlayerProps> = ({ onBackHome }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const scrubberRef = useRef<HTMLDivElement | null>(null);
  const playheadFillRef = useRef<HTMLDivElement | null>(null);
  const playheadKnobRef = useRef<HTMLDivElement | null>(null);
  const timecodeRef = useRef<HTMLSpanElement | null>(null);
  const frameRef = useRef<HTMLSpanElement | null>(null);

  const audioRef = useRef<ShowreelAudioEngine | null>(null);
  const timeRef = useRef<number>(0);
  const playingRef = useRef<boolean>(true);
  const loopRef = useRef<boolean>(true);
  const scrubbingRef = useRef<boolean>(false);
  const activeSceneIdRef = useRef<string>(REEL_SCENES[0].id);
  const configRef = useRef<ReelConfig>(DEFAULT_REEL_CONFIG);
  const exportAbortRef = useRef<AbortController | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isLooping, setIsLooping] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [activeSceneId, setActiveSceneId] = useState<string>(REEL_SCENES[0].id);
  const [config, setConfig] = useState<ReelConfig>(DEFAULT_REEL_CONFIG);
  const [exportState, setExportState] = useState<{
    active: boolean;
    progress: number;
    error: string | null;
    doneMessage: string | null;
  }>({
    active: false,
    progress: 0,
    error: null,
    doneMessage: null,
  });

  configRef.current = config;
  playingRef.current = isPlaying;
  loopRef.current = isLooping;

  const paintTime = useCallback((t: number) => {
    const clamped = clamp(t, 0, REEL_DURATION);
    timeRef.current = clamped;

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        renderShowreelFrame(ctx, canvas.width, canvas.height, clamped, configRef.current);
      }
    }

    const pct = (clamped / REEL_DURATION) * 100;
    if (playheadFillRef.current) {
      playheadFillRef.current.style.transform = `scaleX(${pct / 100})`;
    }
    if (playheadKnobRef.current) {
      playheadKnobRef.current.style.left = `${pct}%`;
    }
    if (timecodeRef.current) {
      timecodeRef.current.textContent = formatTimecode(clamped);
    }
    if (frameRef.current) {
      frameRef.current.textContent = `FR ${String(getFrameNumber(clamped)).padStart(3, '0')} / 900`;
    }

    const scene = getSceneAtTime(clamped);
    if (scene.id !== activeSceneIdRef.current) {
      activeSceneIdRef.current = scene.id;
      setActiveSceneId(scene.id);
    }
  }, []);

  // Re-render current paused frame immediately when credits/accent change
  useEffect(() => {
    paintTime(timeRef.current);
  }, [config, paintTime]);

  // Mount single 60fps animation loop & Web Audio engine
  useEffect(() => {
    const engine = new ShowreelAudioEngine();
    audioRef.current = engine;

    // Wait briefly for web fonts so first frames render with exact typography
    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(() => {
        paintTime(timeRef.current);
      });
    }
    void preloadReelImages().then(() => {
      paintTime(timeRef.current);
    });

    // Allow deterministic URL jump for inspection (?t=7.5 or ?t=13.8)
    const params = new URLSearchParams(window.location.search);
    const initialT = Number(params.get('t'));
    if (Number.isFinite(initialT) && initialT >= 0 && initialT <= REEL_DURATION) {
      timeRef.current = initialT;
      if (params.get('paused') === '1') {
        playingRef.current = false;
        setIsPlaying(false);
      }
    }

    paintTime(timeRef.current);

    let rafId = 0;
    let lastMs = performance.now();

    const loop = (nowMs: number) => {
      const dt = Math.min(0.12, Math.max(0, (nowMs - lastMs) / 1000));
      lastMs = nowMs;

      if (playingRef.current && !scrubbingRef.current) {
        let nextTime = timeRef.current + dt;
        if (nextTime >= REEL_DURATION) {
          if (loopRef.current) {
            nextTime = nextTime % REEL_DURATION;
            engine.resetTracking(nextTime);
          } else {
            nextTime = REEL_DURATION;
            playingRef.current = false;
            setIsPlaying(false);
          }
        }
        paintTime(nextTime);
        engine.syncToTime(nextTime, playingRef.current);
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      engine.dispose();
      audioRef.current = null;
    };
  }, [paintTime]);

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      const next = !prev;
      playingRef.current = next;
      if (next && timeRef.current >= REEL_DURATION - 0.02) {
        timeRef.current = 0;
        audioRef.current?.resetTracking(0);
        paintTime(0);
      }
      return next;
    });
  }, [paintTime]);

  const handleReplay = useCallback(() => {
    audioRef.current?.resetTracking(0);
    paintTime(0);
    playingRef.current = true;
    setIsPlaying(true);
  }, [paintTime]);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) {
        audioRef.current.setMuted(next);
        if (!next) {
          audioRef.current.resetTracking(timeRef.current);
        }
      }
      return next;
    });
  }, []);

  const seekTo = useCallback(
    (targetSec: number, autoPlay?: boolean) => {
      const clamped = clamp(targetSec, 0, REEL_DURATION);
      audioRef.current?.resetTracking(clamped);
      paintTime(clamped);
      if (autoPlay !== undefined) {
        playingRef.current = autoPlay;
        setIsPlaying(autoPlay);
      }
    },
    [paintTime]
  );

  // Keyboard shortcuts (Space, R, M, ArrowLeft/Right, 1-6)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleReplay();
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        handleToggleMute();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        seekTo(timeRef.current + 0.25);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        seekTo(timeRef.current - 0.25);
      } else if (e.key >= '1' && e.key <= '6') {
        const scene = REEL_SCENES[Number(e.key) - 1];
        if (scene) {
          e.preventDefault();
          seekTo(scene.start, true);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [togglePlay, handleReplay, handleToggleMute, seekTo]);

  const updateScrubFromClientX = useCallback(
    (clientX: number) => {
      const bar = scrubberRef.current;
      if (!bar) return;
      const rect = bar.getBoundingClientRect();
      const ratio = clamp((clientX - rect.left) / Math.max(1, rect.width), 0, 1);
      seekTo(ratio * REEL_DURATION);
    },
    [seekTo]
  );

  const handleScrubPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    scrubbingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateScrubFromClientX(e.clientX);
  };

  const handleScrubPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!scrubbingRef.current) return;
    updateScrubFromClientX(e.clientX);
  };

  const handleScrubPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!scrubbingRef.current) return;
    scrubbingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleFullscreen = () => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (el.requestFullscreen) {
      void el.requestFullscreen();
    }
  };

  const handleExportVideo = async () => {
    if (exportState.active) return;

    const controller = new AbortController();
    exportAbortRef.current = controller;
    setExportState({ active: true, progress: 0, error: null, doneMessage: null });

    try {
      const blob = await exportShowreelVideo({
        config: configRef.current,
        width: 1920,
        height: 1080,
        includeAudio: true,
        signal: controller.signal,
        onProgress: (pct) => {
          setExportState((prev) => ({ ...prev, progress: pct }));
        },
      });
      const slug = (configRef.current.designerName || 'gridwork')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      triggerBlobDownload(blob, `${slug || 'gridwork'}-concept-reel-15s.webm`);
      setExportState({
        active: false,
        progress: 100,
        error: null,
        doneMessage: '1080p WebM exported with synchronized audio.',
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to export video.';
      setExportState({
        active: false,
        progress: 0,
        error: msg === 'Export cancelled.' ? null : msg,
        doneMessage: null,
      });
    } finally {
      exportAbortRef.current = null;
    }
  };

  const handleCancelExport = () => {
    exportAbortRef.current?.abort();
  };

  const currentScene = REEL_SCENES.find((s) => s.id === activeSceneId) ?? REEL_SCENES[0];

  return (
    <div
      className="min-h-screen bg-[#050505] text-[#F4F2EC] selection:bg-[#FF3B1F] selection:text-white"
      data-scene={activeSceneId}
      data-playing={isPlaying ? 'true' : 'false'}
    >
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#050505]/90 backdrop-blur-md border-b border-[#1E1E22]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-[64px] flex items-center justify-between gap-8">
          <div className="flex items-center gap-3 shrink-0">
            {onBackHome && (
              <button
                type="button"
                onClick={onBackHome}
                className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#A1A1AA] hover:text-[#F4F2EC] transition-colors cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Gridwork</span>
              </button>
            )}
            {onBackHome && (
              <span className="text-[#3F3F46]" aria-hidden="true">
                /
              </span>
            )}
            <a
              href="#reel"
              className="font-display font-extrabold text-[18px] tracking-tight text-[#F4F2EC] no-underline whitespace-nowrap shrink-0"
            >
              Concept Reel
            </a>
          </div>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-[14px] font-medium text-[#A1A1AA]"
          >
            <a
              href="#reel"
              className="hover:text-[#F4F2EC] transition-colors no-underline whitespace-nowrap shrink-0"
            >
              Concept Film
            </a>
            <a
              href="#breakdown"
              className="hover:text-[#F4F2EC] transition-colors no-underline whitespace-nowrap shrink-0"
            >
              Act Breakdown
            </a>
            <a
              href="#credits"
              className="hover:text-[#F4F2EC] transition-colors no-underline whitespace-nowrap shrink-0"
            >
              Customize Titles
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            {exportState.active ? (
              <button
                type="button"
                onClick={handleCancelExport}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-semibold bg-[#18181B] border border-[#2E2E35] text-[#F4F2EC] hover:border-[#F4F2EC] transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
              >
                <X className="w-3.5 h-3.5" />
                <span>Recording {exportState.progress}%</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleExportVideo()}
                style={{ backgroundColor: config.accentColor }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-semibold text-white hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export 15s Video</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-[1140px] mx-auto px-4 sm:px-8 pt-5 pb-20 space-y-14">
        {/* CINEMA STAGE SECTION */}
        <section id="reel" className="space-y-3.5">
          <div className="max-w-[1040px] mx-auto flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1.5">
            <div>
              <h1 className="font-display text-[24px] sm:text-[30px] font-bold tracking-tight text-[#F4F2EC] m-0 leading-tight">
                Gridwork Concept Video
              </h1>
            </div>
            <div className="text-[12.5px] text-[#A1A1AA] font-mono-code tabular-nums">
              <span>15.00s</span>
              <span aria-hidden="true" className="mx-2 text-[#52525B]">
                ·
              </span>
              <span>60 FPS</span>
              <span aria-hidden="true" className="mx-2 text-[#52525B]">
                ·
              </span>
              <span>1920×1080</span>
              <span aria-hidden="true" className="mx-2 text-[#52525B]">
                ·
              </span>
              <span>120 BPM</span>
            </div>
          </div>

          {/* 16:9 High-DPI Broadcast Canvas */}
          <div
            ref={stageRef}
            className="relative w-full max-w-[1040px] mx-auto aspect-video rounded-2xl overflow-hidden bg-white border border-[#232329] shadow-[0_24px_80px_-24px_rgba(0,0,0,0.85)]"
          >
            <canvas
              ref={canvasRef}
              width={1920}
              height={1080}
              data-testid="showreel-canvas"
              onClick={togglePlay}
              aria-label="15-second Gridwork concept video canvas"
              className="w-full h-full block cursor-pointer"
            />
          </div>

          {/* Director's Transport & 6-Act Timeline Scrubber */}
          <div className="max-w-[1040px] mx-auto bg-[#0D0D10] border border-[#202026] rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 space-y-3">
            {/* Scrubber Track with 6 Proportional Scene Dividers */}
            <div
              ref={scrubberRef}
              role="slider"
              tabIndex={0}
              aria-label="Showreel timeline position"
              aria-valuemin={0}
              aria-valuemax={REEL_DURATION}
              aria-valuenow={Number(timeRef.current.toFixed(2))}
              onPointerDown={handleScrubPointerDown}
              onPointerMove={handleScrubPointerMove}
              onPointerUp={handleScrubPointerUp}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') seekTo(timeRef.current + 0.5);
                if (e.key === 'ArrowLeft') seekTo(timeRef.current - 0.5);
              }}
              className="relative h-8 flex items-center cursor-pointer select-none touch-none group"
            >
              <div className="relative w-full h-2 rounded-full bg-[#1F1F26] overflow-hidden">
                <div
                  ref={playheadFillRef}
                  style={{
                    backgroundColor: config.accentColor,
                    transform: 'scaleX(0)',
                  }}
                  className="absolute inset-y-0 left-0 w-full origin-left will-change-transform"
                />
                {/* Act Boundary Ticks */}
                {REEL_SCENES.slice(1).map((scene) => (
                  <div
                    key={scene.id}
                    style={{ left: `${(scene.start / REEL_DURATION) * 100}%` }}
                    className="absolute inset-y-0 w-[2px] bg-[#050505]"
                  />
                ))}
              </div>
              <div
                ref={playheadKnobRef}
                style={{ left: '0%' }}
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#F4F2EC] border-2 border-[#050505] shadow-sm transition-transform group-hover:scale-125 pointer-events-none"
              />
            </div>

            {/* Controls Row */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause showreel' : 'Play showreel'}
                  className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#F4F2EC] text-[#0A0A0C] text-[13.5px] font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4" fill="currentColor" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" fill="currentColor" />
                      <span>Play</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleReplay}
                  aria-label="Replay from start"
                  title="Replay (R)"
                  className="w-10 h-10 rounded-lg border border-[#26262E] bg-[#141419] text-[#D4D4D8] hover:text-[#F4F2EC] hover:border-[#3F3F46] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={isMuted ? 'Unmute sound design' : 'Mute sound design'}
                  title="Toggle Sound (M)"
                  className={`inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg border text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isMuted
                      ? 'border-[#26262E] bg-[#141419] text-[#A1A1AA] hover:text-[#F4F2EC]'
                      : 'border-[#F4F2EC]/40 bg-[#1C1C23] text-[#F4F2EC]'
                  }`}
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  <span className="hidden sm:inline">{isMuted ? 'Sound Off' : 'Sound On'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsLooping((prev) => !prev)}
                  aria-label={isLooping ? 'Disable loop' : 'Enable loop'}
                  aria-pressed={isLooping}
                  title="Loop playback"
                  className={`w-10 h-10 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                    isLooping
                      ? 'border-[#F4F2EC]/35 bg-[#1C1C23] text-[#F4F2EC]'
                      : 'border-[#26262E] bg-[#141419] text-[#71717A] hover:text-[#D4D4D8]'
                  }`}
                >
                  <Repeat className="w-4 h-4" />
                </button>
              </div>

              {/* Active Act Readout + Tabular Timecode */}
              <div className="flex items-center gap-4 text-[13px]">
                <span className="hidden lg:inline text-[#A1A1AA] truncate max-w-[280px]">
                  0{currentScene.index}. {currentScene.title}
                </span>

                <div className="font-mono-code tabular-nums text-[#F4F2EC] flex items-center gap-3">
                  <span ref={timecodeRef}>00:00.00</span>
                  <span className="text-[#52525B]">/ 00:15.00</span>
                  <span ref={frameRef} className="hidden sm:inline text-[#71717A]">
                    FR 000 / 900
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleFullscreen}
                  aria-label="Enter fullscreen"
                  title="Fullscreen"
                  className="w-10 h-10 rounded-lg border border-[#26262E] bg-[#141419] text-[#D4D4D8] hover:text-[#F4F2EC] hover:border-[#3F3F46] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Export Status / Feedback Banner (only visible when exporting or after export) */}
            {(exportState.active || exportState.error || exportState.doneMessage) && (
              <div className="pt-3 border-t border-[#1E1E24] flex flex-wrap items-center justify-between gap-3 text-[13px]">
                {exportState.active && (
                  <span className="text-[#D4D4D8] font-mono-code tabular-nums">
                    Rendering 1920×1080 WebM with synchronized Web Audio… {exportState.progress}%
                  </span>
                )}
                {exportState.doneMessage && (
                  <span className="text-[#D9FF3F]">{exportState.doneMessage}</span>
                )}
                {exportState.error && (
                  <span className="text-[#FF6B6B]">{exportState.error}</span>
                )}
              </div>
            )}
          </div>
        </section>

        {/* SHOT BREAKDOWN — 6 CHOREOGRAPHED SEQUENCES */}
        <section id="breakdown" className="space-y-6 pt-2 border-t border-[#1B1B20]">
          <div className="flex flex-wrap items-end justify-between gap-4 pt-6">
            <div>
              <h2 className="font-display text-[24px] sm:text-[30px] font-bold tracking-tight text-[#F4F2EC] m-0">
                Act Breakdown
              </h2>
              <p className="text-[14.5px] text-[#A1A1AA] mt-1.5 mb-0 max-w-2xl">
                Six continuous Gridwork sequences choreographed to 120 BPM. Select any act to jump directly to its entry frame.
              </p>
            </div>
            <div className="text-[12.5px] font-mono-code text-[#71717A]">
              Keys 1–6 jump acts · Space play/pause · M sound
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {REEL_SCENES.map((scene) => {
              const isActive = scene.id === activeSceneId;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => seekTo(scene.start, true)}
                  className={`text-left rounded-2xl p-5 border transition-colors cursor-pointer flex flex-col justify-between gap-4 ${
                    isActive
                      ? 'bg-[#141419] border-[#F4F2EC]/55'
                      : 'bg-[#0C0C0F] border-[#1F1F25] hover:border-[#3A3A44]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[12px] font-mono-code tabular-nums text-[#8A8A94]">
                      <span>
                        0{scene.index} · {formatTimecode(scene.start)} – {formatTimecode(scene.end)}
                      </span>
                      {isActive && (
                        <span style={{ color: config.accentColor }} className="font-semibold">
                          Playing
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-[18px] font-bold text-[#F4F2EC] m-0 leading-snug">
                      {scene.title}
                    </h3>
                    <p className="text-[13.5px] text-[#A1A1AA] m-0 leading-relaxed">
                      {scene.subtitle}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#1D1D23] text-[12px] text-[#71717A]">
                    {scene.craftNotes}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* PERSONALIZE RÉSUMÉ CREDITS */}
        <section id="credits" className="pt-8 border-t border-[#1B1B20]">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-8 items-start">
            <div className="space-y-3">
              <h2 className="font-display text-[24px] sm:text-[30px] font-bold tracking-tight text-[#F4F2EC] m-0">
                Customize Concept Titles
              </h2>
              <p className="text-[14.5px] text-[#A1A1AA] m-0 leading-relaxed max-w-md">
                Tailor the opening title card, signature resolve lockup, and focal accent color in real time, then export your 15-second 1080p Gridwork concept video.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    seekTo(13.85, false);
                    document.getElementById('reel')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-4 py-2 rounded-lg border border-[#2D2D36] bg-[#141419] text-[13.5px] font-semibold text-[#F4F2EC] hover:border-[#F4F2EC]/60 transition-colors cursor-pointer"
                >
                  Preview Finale Lockup
                </button>
                <button
                  type="button"
                  onClick={() => setConfig(DEFAULT_REEL_CONFIG)}
                  className="px-4 py-2 rounded-lg text-[13.5px] font-medium text-[#A1A1AA] hover:text-[#F4F2EC] transition-colors cursor-pointer"
                >
                  Reset Defaults
                </button>
              </div>
            </div>

            <div className="bg-[#0D0D10] border border-[#202026] rounded-2xl p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="reel-designer-name"
                  className="block text-[12.5px] font-medium text-[#A1A1AA]"
                >
                  Brand / Title
                </label>
                <input
                  id="reel-designer-name"
                  type="text"
                  maxLength={28}
                  value={config.designerName}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, designerName: e.target.value }))
                  }
                  className="w-full h-10 px-3.5 rounded-lg bg-[#15151A] border border-[#27272F] text-[14px] text-[#F4F2EC] focus:border-[#F4F2EC] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="reel-role-title"
                  className="block text-[12.5px] font-medium text-[#A1A1AA]"
                >
                  Tagline
                </label>
                <input
                  id="reel-role-title"
                  type="text"
                  maxLength={44}
                  value={config.roleTitle}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, roleTitle: e.target.value }))
                  }
                  className="w-full h-10 px-3.5 rounded-lg bg-[#15151A] border border-[#27272F] text-[14px] text-[#F4F2EC] focus:border-[#F4F2EC] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label
                  htmlFor="reel-disciplines"
                  className="block text-[12.5px] font-medium text-[#A1A1AA]"
                >
                  Stack / Track Line
                </label>
                <input
                  id="reel-disciplines"
                  type="text"
                  maxLength={68}
                  value={config.disciplines}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, disciplines: e.target.value }))
                  }
                  className="w-full h-10 px-3.5 rounded-lg bg-[#15151A] border border-[#27272F] text-[14px] text-[#F4F2EC] focus:border-[#F4F2EC] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="reel-contact"
                  className="block text-[12.5px] font-medium text-[#A1A1AA]"
                >
                  Footer / Subtitle Line
                </label>
                <input
                  id="reel-contact"
                  type="text"
                  maxLength={54}
                  value={config.contactLine}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, contactLine: e.target.value }))
                  }
                  className="w-full h-10 px-3.5 rounded-lg bg-[#15151A] border border-[#27272F] text-[14px] text-[#F4F2EC] focus:border-[#F4F2EC] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <span className="block text-[12.5px] font-medium text-[#A1A1AA]">
                  Focal Accent
                </span>
                <div className="flex items-center gap-2.5 h-10">
                  {ACCENT_PRESETS.map((preset) => {
                    const selected = config.accentColor === preset.hex;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          setConfig((prev) => ({ ...prev, accentColor: preset.hex }))
                        }
                        aria-label={`Set accent color to ${preset.label}`}
                        aria-pressed={selected}
                        style={{ backgroundColor: preset.hex }}
                        className={`w-8 h-8 rounded-lg transition-transform cursor-pointer ${
                          selected
                            ? 'ring-2 ring-[#F4F2EC] ring-offset-2 ring-offset-[#0D0D10] scale-105'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
