import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Download,
  Maximize2,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SlidersHorizontal,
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

interface ShowreelSectionProps {
  onOpenFullStudio?: () => void;
}

export const ShowreelSection: React.FC<ShowreelSectionProps> = ({ onOpenFullStudio }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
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
  const inViewRef = useRef<boolean>(true);
  const loopRef = useRef<boolean>(true);
  const scrubbingRef = useRef<boolean>(false);
  const activeSceneIdRef = useRef<string>(REEL_SCENES[0].id);
  const configRef = useRef<ReelConfig>(DEFAULT_REEL_CONFIG);
  const exportAbortRef = useRef<AbortController | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isLooping, setIsLooping] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [showCredits, setShowCredits] = useState(false);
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

  useEffect(() => {
    paintTime(timeRef.current);
  }, [config, paintTime]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        inViewRef.current = Boolean(entry?.isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const engine = new ShowreelAudioEngine();
    audioRef.current = engine;

    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(() => {
        paintTime(timeRef.current);
      });
    }
    void preloadReelImages().then(() => {
      paintTime(timeRef.current);
    });

    paintTime(0);

    let rafId = 0;
    let lastMs = performance.now();

    const loop = (nowMs: number) => {
      const dt = Math.min(0.12, Math.max(0, (nowMs - lastMs) / 1000));
      lastMs = nowMs;

      if (playingRef.current && inViewRef.current && !scrubbingRef.current) {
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

  return (
    <section
      id="showreel"
      ref={sectionRef}
      data-scene={activeSceneId}
      className="border-t border-[var(--gw-line)] py-16 sm:py-20"
    >
      <div className="max-w-[1120px] mx-auto px-5 sm:px-7 space-y-6">
        {/* Section Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="font-display text-[30px] sm:text-[38px] font-bold tracking-[-0.03em] leading-[1.1] text-[var(--gw-ink)] m-0">
              15 seconds inside Gridwork.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowCredits((prev) => !prev)}
              aria-expanded={showCredits}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-[13px] font-semibold bg-[var(--gw-card)] border border-[var(--gw-line2)] text-[var(--gw-ink)] hover:border-[var(--gw-accent)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{showCredits ? 'Hide Titles' : 'Customize Titles'}</span>
            </button>

            {exportState.active ? (
              <button
                type="button"
                onClick={() => exportAbortRef.current?.abort()}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-[13px] font-semibold bg-[var(--gw-card)] border border-[var(--gw-line2)] text-[var(--gw-ink)] cursor-pointer whitespace-nowrap tabular-nums"
              >
                <X className="w-3.5 h-3.5" />
                <span>Recording {exportState.progress}%</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleExportVideo()}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-[13px] font-semibold bg-[var(--gw-btn)] text-[var(--gw-on-btn)] hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export 15s Video</span>
              </button>
            )}
          </div>
        </div>

        {/* Cinema Stage Card */}
        <div className="bg-[#09090B] border border-[var(--gw-line2)] rounded-2xl p-3 sm:p-4 space-y-3.5 shadow-[var(--gw-shadow)]">
          <div
            ref={stageRef}
            className="relative w-full aspect-video rounded-xl overflow-hidden bg-white border border-[#232329]"
          >
            <canvas
              ref={canvasRef}
              width={1920}
              height={1080}
              data-testid="embedded-showreel-canvas"
              onClick={togglePlay}
              aria-label="15-second Gridwork concept video canvas"
              className="w-full h-full block cursor-pointer"
            />
          </div>

          {/* Scrubber Track */}
          <div className="px-1 space-y-2.5">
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
              className="relative h-7 flex items-center cursor-pointer select-none touch-none group"
            >
              <div className="relative w-full h-1.5 rounded-full bg-[#22222A] overflow-hidden">
                <div
                  ref={playheadFillRef}
                  style={{
                    backgroundColor: config.accentColor,
                    transform: 'scaleX(0)',
                  }}
                  className="absolute inset-y-0 left-0 w-full origin-left will-change-transform"
                />
                {REEL_SCENES.slice(1).map((scene) => (
                  <div
                    key={scene.id}
                    style={{ left: `${(scene.start / REEL_DURATION) * 100}%` }}
                    className="absolute inset-y-0 w-[2px] bg-[#09090B]"
                  />
                ))}
              </div>
              <div
                ref={playheadKnobRef}
                style={{ left: '0%' }}
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#F4F2EC] border-2 border-[#09090B] transition-transform group-hover:scale-125 pointer-events-none"
              />
            </div>

            {/* Transport Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause showreel' : 'Play showreel'}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#F4F2EC] text-[#0A0A0C] text-[13px] font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" fill="currentColor" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" fill="currentColor" />
                      <span>Play</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleReplay}
                  aria-label="Replay showreel"
                  className="w-9 h-9 rounded-lg border border-[#26262E] bg-[#141419] text-[#D4D4D8] hover:text-[#F4F2EC] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={isMuted ? 'Unmute sound design' : 'Mute sound design'}
                  className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isMuted
                      ? 'border-[#26262E] bg-[#141419] text-[#A1A1AA] hover:text-[#F4F2EC]'
                      : 'border-[#F4F2EC]/40 bg-[#1C1C23] text-[#F4F2EC]'
                  }`}
                >
                  {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">{isMuted ? 'Sound Off' : 'Sound On'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsLooping((prev) => !prev)}
                  aria-label={isLooping ? 'Disable loop' : 'Enable loop'}
                  aria-pressed={isLooping}
                  className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                    isLooping
                      ? 'border-[#F4F2EC]/35 bg-[#1C1C23] text-[#F4F2EC]'
                      : 'border-[#26262E] bg-[#141419] text-[#71717A]'
                  }`}
                >
                  <Repeat className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-3 text-[12.5px]">
                <div className="font-mono-code tabular-nums text-[#F4F2EC] flex items-center gap-2">
                  <span ref={timecodeRef}>00:00.00</span>
                  <span className="text-[#52525B]">/ 00:15.00</span>
                  <span ref={frameRef} className="hidden sm:inline text-[#71717A]">
                    FR 000 / 900
                  </span>
                </div>

                {onOpenFullStudio && (
                  <button
                    type="button"
                    onClick={onOpenFullStudio}
                    aria-label="Open full-screen showreel studio"
                    className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#26262E] bg-[#141419] text-[#D4D4D8] hover:text-[#F4F2EC] hover:border-[#3F3F46] text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Full Studio</span>
                  </button>
                )}
              </div>
            </div>

            {(exportState.active || exportState.error || exportState.doneMessage) && (
              <div className="pt-2.5 border-t border-[#1E1E24] text-[12.5px]">
                {exportState.active && (
                  <span className="text-[#D4D4D8] font-mono-code tabular-nums">
                    Rendering 1920×1080 WebM with synchronized Web Audio… {exportState.progress}%
                  </span>
                )}
                {exportState.doneMessage && (
                  <span className="text-[#D9FF3F]">{exportState.doneMessage}</span>
                )}
                {exportState.error && <span className="text-[#FF6B6B]">{exportState.error}</span>}
              </div>
            )}
          </div>
        </div>

        {/* Inline Expandable Credits Customizer */}
        {showCredits && (
          <div className="bg-[var(--gw-card)] border border-[var(--gw-line)] rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            <div className="space-y-1">
              <label
                htmlFor="embed-designer-name"
                className="block text-[12px] font-medium text-[var(--gw-muted)]"
              >
                Brand / Title
              </label>
              <input
                id="embed-designer-name"
                type="text"
                maxLength={28}
                value={config.designerName}
                onChange={(e) => setConfig((prev) => ({ ...prev, designerName: e.target.value }))}
                className="w-full h-9 px-3 rounded-lg bg-[var(--gw-paper)] border border-[var(--gw-line2)] text-[13.5px] text-[var(--gw-ink)]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="embed-role-title"
                className="block text-[12px] font-medium text-[var(--gw-muted)]"
              >
                Tagline
              </label>
              <input
                id="embed-role-title"
                type="text"
                maxLength={44}
                value={config.roleTitle}
                onChange={(e) => setConfig((prev) => ({ ...prev, roleTitle: e.target.value }))}
                className="w-full h-9 px-3 rounded-lg bg-[var(--gw-paper)] border border-[var(--gw-line2)] text-[13.5px] text-[var(--gw-ink)]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="embed-contact"
                className="block text-[12px] font-medium text-[var(--gw-muted)]"
              >
                Footer Line
              </label>
              <input
                id="embed-contact"
                type="text"
                maxLength={54}
                value={config.contactLine}
                onChange={(e) => setConfig((prev) => ({ ...prev, contactLine: e.target.value }))}
                className="w-full h-9 px-3 rounded-lg bg-[var(--gw-paper)] border border-[var(--gw-line2)] text-[13.5px] text-[var(--gw-ink)]"
              />
            </div>

            <div className="space-y-1">
              <span className="block text-[12px] font-medium text-[var(--gw-muted)]">Accent</span>
              <div className="flex items-center gap-2 h-9">
                {ACCENT_PRESETS.map((preset) => {
                  const selected = config.accentColor === preset.hex;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setConfig((prev) => ({ ...prev, accentColor: preset.hex }))}
                      aria-label={`Set reel accent to ${preset.label}`}
                      aria-pressed={selected}
                      style={{ backgroundColor: preset.hex }}
                      className={`w-7 h-7 rounded-md cursor-pointer transition-transform ${
                        selected ? 'ring-2 ring-[var(--gw-ink)] ring-offset-2 ring-offset-[var(--gw-card)] scale-105' : 'opacity-80 hover:opacity-100'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => seekTo(13.85, false)}
              className="h-9 px-3.5 rounded-lg bg-[var(--gw-panel)] border border-[var(--gw-line2)] text-[13px] font-semibold text-[var(--gw-ink)] hover:border-[var(--gw-accent)] transition-colors cursor-pointer whitespace-nowrap"
            >
              Preview Finale
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
