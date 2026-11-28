import { preloadReelImages } from './assets';
import { ShowreelAudioEngine } from './audioEngine';
import { renderShowreelFrame } from './scenes';
import { REEL_DURATION, REEL_FPS, type ReelConfig } from './timeline';

export interface ExportOptions {
  config: ReelConfig;
  width?: number;
  height?: number;
  includeAudio?: boolean;
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}

function pickSupportedMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return '';
}

/**
 * Records the complete 15.00-second showreel at native 1080p / 60fps with synchronized Web Audio
 * and returns a downloadable WebM Blob.
 */
export async function exportShowreelVideo(options: ExportOptions): Promise<Blob> {
  const {
    config,
    width = 1920,
    height = 1080,
    includeAudio = true,
    onProgress,
    signal,
  } = options;

  if (typeof MediaRecorder === 'undefined') {
    throw new Error('Video recording is not supported in this browser.');
  }

  await preloadReelImages();

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to initialize graphics context for export.');
  }

  // Render frame 0 before capturing stream
  renderShowreelFrame(ctx, width, height, 0, config);

  const videoStream = canvas.captureStream(REEL_FPS);
  const tracks: MediaStreamTrack[] = [...videoStream.getVideoTracks()];

  let audioEngine: ShowreelAudioEngine | null = null;
  let stopAudio: (() => void) | null = null;

  if (includeAudio) {
    try {
      audioEngine = new ShowreelAudioEngine();
      const audioCapture = audioEngine.createExportAudioStream();
      if (audioCapture) {
        tracks.push(...audioCapture.stream.getAudioTracks());
        stopAudio = audioCapture.stop;
      }
    } catch {
      // Fallback cleanly to video-only if AudioContext is blocked
    }
  }

  const combinedStream = new MediaStream(tracks);
  const mimeType = pickSupportedMimeType();
  const recorder = new MediaRecorder(combinedStream, {
    ...(mimeType ? { mimeType } : {}),
    videoBitsPerSecond: 8_000_000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) {
      chunks.push(event.data);
    }
  };

  return await new Promise<Blob>((resolve, reject) => {
    let rafId = 0;
    let finished = false;

    const cleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (stopAudio) stopAudio();
      if (audioEngine) audioEngine.dispose();
      combinedStream.getTracks().forEach((track) => track.stop());
    };

    const handleAbort = () => {
      if (finished) return;
      finished = true;
      cleanup();
      if (recorder.state !== 'inactive') {
        recorder.stop();
      }
      reject(new Error('Export cancelled.'));
    };

    if (signal) {
      if (signal.aborted) {
        handleAbort();
        return;
      }
      signal.addEventListener('abort', handleAbort, { once: true });
    }

    recorder.onerror = () => {
      if (finished) return;
      finished = true;
      cleanup();
      reject(new Error('Video encoder encountered an error during export.'));
    };

    recorder.onstop = () => {
      if (finished) return;
      finished = true;
      cleanup();
      if (signal) signal.removeEventListener('abort', handleAbort);
      const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
      resolve(blob);
    };

    recorder.start(250);
    const startMs = performance.now();

    const tick = (nowMs: number) => {
      if (finished) return;
      const elapsedSec = (nowMs - startMs) / 1000;
      const clamped = Math.min(REEL_DURATION, elapsedSec);
      renderShowreelFrame(ctx, width, height, clamped, config);
      onProgress?.(Math.min(100, Math.round((clamped / REEL_DURATION) * 100)));

      if (elapsedSec >= REEL_DURATION) {
        if (recorder.state !== 'inactive') {
          recorder.stop();
        }
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
  });
}

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
