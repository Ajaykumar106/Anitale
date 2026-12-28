'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Hls from 'hls.js';
import { Volume2, VolumeX, AlertCircle, Play } from 'lucide-react';

export const SAMPLE_DEMO_VIDEO_URL = 'https://www.w3schools.com/html/mov_bbb.mp4';

interface NormalizedStream {
  kind: 'video' | 'hls' | 'iframe';
  url: string;
}

export function normalizeStreamUrl(rawUrl: string): NormalizedStream {
  const url = rawUrl.trim();
  const lower = url.toLowerCase();

  if (lower.includes('.m3u8')) {
    return { kind: 'hls', url };
  }

  if (
    lower.endsWith('.mp4') ||
    lower.endsWith('.webm') ||
    lower.endsWith('.m4v') ||
    lower.includes('.mp4?') ||
    lower.includes('.webm?')
  ) {
    return { kind: 'video', url };
  }

  // Normalize standard YouTube watch / short / live URLs to embed format
  const ytMatch =
    url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/live\/)([A-Za-z0-9_-]{6,})/) ||
    url.match(/youtube\.com\/embed\/([A-Za-z0-9_-]{6,})/);
  if (ytMatch?.[1]) {
    return {
      kind: 'iframe',
      url: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`,
    };
  }

  // Normalize Google Drive share URLs to /preview
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if (driveMatch?.[1]) {
    return {
      kind: 'iframe',
      url: `https://drive.google.com/file/d/${driveMatch[1]}/preview`,
    };
  }

  return { kind: 'iframe', url };
}

export function LiveVideoPlayer({
  url,
  title,
  playbackOffsetSeconds = 0,
}: {
  url: string;
  title: string;
  playbackOffsetSeconds?: number;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const offsetRef = useRef<number>(playbackOffsetSeconds);
  const [muted, setMuted] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Keep latest offset in a ref without triggering src reloads on every timer tick
  useEffect(() => {
    offsetRef.current = playbackOffsetSeconds;
  }, [playbackOffsetSeconds]);

  const normalized = useMemo(() => normalizeStreamUrl(url), [url]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || normalized.kind === 'iframe') return;

    let hls: Hls | null = null;
    let seekApplied = false;

    const applyInitialSeek = () => {
      if (seekApplied) return;
      seekApplied = true;
      const offset = offsetRef.current;
      if (offset > 2 && Number.isFinite(video.duration) && video.duration > 3) {
        const safeTime = offset < video.duration ? offset : offset % video.duration;
        try {
          video.currentTime = safeTime;
        } catch {
          // ignore seek errors before buffered range ready
        }
      }
    };

    const tryAutoplay = () => {
      video.muted = true;
      video
        .play()
        .then(() => {
          setErrorMessage(null);
          setIsPlaying(true);
        })
        .catch(() => {
          setIsPlaying(false);
        });
    };

    const handleLoadedMetadata = () => {
      applyInitialSeek();
      tryAutoplay();
    };

    video.addEventListener('loadedmetadata', handleLoadedMetadata);

    if (normalized.kind === 'hls') {
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = normalized.url;
        tryAutoplay();
      } else if (Hls.isSupported()) {
        hls = new Hls({ enableWorker: true });
        hls.loadSource(normalized.url);
        hls.attachMedia(video);
        hls.on(Hls.Events.MANIFEST_PARSED, tryAutoplay);
        hls.on(Hls.Events.ERROR, (_, data) => {
          if (data.fatal) {
            setErrorMessage('HLS stream failed to load or is blocked by CORS.');
          }
        });
      } else {
        queueMicrotask(() => {
          setErrorMessage('HLS playback is not supported in this browser.');
        });
      }
    } else {
      video.src = normalized.url;
      video.load();
      tryAutoplay();
    }

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      if (hls) {
        hls.destroy();
      }
    };
  }, [normalized.url, normalized.kind]);

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setMuted(nextMuted);
    if (video.paused) {
      video.play().catch(() => {});
    }
  };

  if (normalized.kind === 'iframe') {
    return (
      <div className="relative z-20 w-full h-full bg-black">
        <iframe
          src={normalized.url}
          className="w-full h-full border-0"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          title={title}
        />
      </div>
    );
  }

  return (
    <div className="relative z-20 w-full h-full bg-black group">
      <video
        ref={videoRef}
        controls
        playsInline
        loop={normalized.url === SAMPLE_DEMO_VIDEO_URL}
        muted={muted}
        onPlay={() => {
          setErrorMessage(null);
          setIsPlaying(true);
        }}
        onPause={() => setIsPlaying(false)}
        onError={() =>
          setErrorMessage(
            'Stream URL returned an error or blocked playback. Check URL / CORS settings in Admin Live.'
          )
        }
        className="w-full h-full object-contain bg-black"
      />

      {errorMessage && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/85 p-6 text-center space-y-2">
          <AlertCircle className="w-8 h-8 text-red-400" />
          <p className="text-sm font-bold text-white">Video Playback Error</p>
          <p className="text-xs text-zinc-300 max-w-md">{errorMessage}</p>
        </div>
      )}

      {!errorMessage && (
        <div className="absolute top-4 right-4 z-30 flex items-center gap-2">
          {!isPlaying && (
            <button
              type="button"
              onClick={() => videoRef.current?.play().catch(() => {})}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white shadow-lg"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Play Stream
            </button>
          )}
          <button
            type="button"
            onClick={toggleSound}
            className="inline-flex items-center gap-1.5 rounded-full bg-black/80 hover:bg-black border border-white/20 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md shadow-lg transition-colors"
          >
            {muted ? (
              <>
                <VolumeX className="w-3.5 h-3.5 text-amber-400" />
                Sound Off • Tap to Unmute
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                Sound On
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
