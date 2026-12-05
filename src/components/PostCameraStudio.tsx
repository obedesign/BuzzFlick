import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Music,
  RefreshCw,
  Sparkles,
  Timer,
  LayoutGrid,
  Ratio,
  Wand2,
  ScrollText,
  SlidersHorizontal,
  Image as ImageIcon,
  Type,
  Download,
  Scissors,
  ArrowRight,
  Check,
  Volume2
} from 'lucide-react';
import { VideoItem, VideoTemplate, PostDraft } from '../types';
import { PostPublishScreen, CapturedMediaPayload } from './PostPublishScreen';

interface PostCameraStudioProps {
  isOpen: boolean;
  initialTemplate?: VideoTemplate | null;
  currentUser: { username: string; name: string; avatar: string };
  draftsCount: number;
  onClose: () => void;
  onPublish: (video: VideoItem) => void;
  onSaveDraft: (draft: PostDraft) => void;
  onNotify: (msg: string) => void;
}

type CaptureMode = '10m' | '60s' | '15s' | 'PHOTO' | 'TEXT';

const CAMERA_MODES: CaptureMode[] = ['10m', '60s', '15s', 'PHOTO', 'TEXT'];

const SOUNDS = [
  { id: 's1', title: 'Midnight Highway - Synthwave Cut', artist: 'Neon Pulse', duration: '0:30' },
  { id: 's2', title: 'Velocity Drop - BeatSync Original', artist: 'Elena Vance', duration: '0:15' },
  { id: 's3', title: 'Cyberpunk Lofi - Clean Edit', artist: 'Alex Rivers', duration: '0:45' },
  { id: 's4', title: 'Golden Hour Echoes - Film Mix', artist: 'Nomad Nate', duration: '0:24' },
  { id: 's5', title: 'Kitchen Groove - Speed Cut', artist: 'Mia Culinary', duration: '0:18' }
];

const FILTERS = [
  { id: 'orig', name: 'Original', css: 'none', swatch: 'from-zinc-500 to-zinc-800' },
  { id: 'vivid', name: 'Vivid', css: 'saturate(1.45) contrast(1.08)', swatch: 'from-[#00F0FF] to-[#FF2A5F]' },
  { id: 'cyber', name: 'Cyber', css: 'contrast(1.2) saturate(1.3) hue-rotate(15deg)', swatch: 'from-[#00F0FF] to-[#7C3AED]' },
  { id: 'warm', name: 'Golden', css: 'sepia(0.28) saturate(1.3) brightness(1.05)', swatch: 'from-[#FFB800] to-[#FF5E62]' },
  { id: 'noir', name: 'Noir', css: 'grayscale(1) contrast(1.3)', swatch: 'from-zinc-200 to-black' },
  { id: 'retro', name: 'Film', css: 'contrast(0.95) sepia(0.22) brightness(1.04)', swatch: 'from-amber-300 to-emerald-800' }
];

const EFFECTS = [
  { id: 'none', label: 'None' },
  { id: 'glow', label: 'Prism Glow' },
  { id: 'vignette', label: 'Cinema Vignette' },
  { id: 'neon', label: 'Neon Frame' }
] as const;

const TEXT_STYLES = [
  { id: 'glass', className: 'bg-black/60 text-white border border-white/25 backdrop-blur-md', dot: 'bg-zinc-700' },
  { id: 'white', className: 'bg-transparent text-white drop-shadow-[0_3px_12px_rgba(0,0,0,0.95)]', dot: 'bg-white' },
  { id: 'cyan', className: 'bg-[#00F0FF] text-black', dot: 'bg-[#00F0FF]' },
  { id: 'amber', className: 'bg-[#FFB800] text-black', dot: 'bg-[#FFB800]' },
  { id: 'coral', className: 'bg-[#FF2A5F] text-white', dot: 'bg-[#FF2A5F]' }
];

const TEXT_CANVAS_GRADIENTS = [
  'bg-gradient-to-br from-[#0B1622] via-[#1B2B4B] to-[#00F0FF]/40',
  'bg-gradient-to-br from-[#2A1708] via-[#6B2D12] to-[#FFB800]/50',
  'bg-gradient-to-br from-[#230B14] via-[#5C1232] to-[#FF2A5F]/45',
  'bg-gradient-to-br from-[#12071F] via-[#3B1764] to-[#7C3AED]/45'
];

const FALLBACK_CAMERA_VIDEO =
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';
const FALLBACK_CAMERA_POSTER =
  'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=800&q=80';

export const PostCameraStudio: React.FC<PostCameraStudioProps> = ({
  isOpen,
  initialTemplate = null,
  currentUser,
  draftsCount,
  onClose,
  onPublish,
  onSaveDraft,
  onNotify
}) => {
  const [step, setStep] = useState<'camera' | 'publish'>('camera');
  const [captureMode, setCaptureMode] = useState<CaptureMode>('15s');

  // Live camera stream state
  const liveVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [hasLiveCamera, setHasLiveCamera] = useState(false);

  // Uploaded or template media override
  const [selectedMediaUrl, setSelectedMediaUrl] = useState<string | null>(null);
  const [selectedMediaType, setSelectedMediaType] = useState<'video' | 'image'>('video');
  const [selectedPosterUrl, setSelectedPosterUrl] = useState<string | undefined>(undefined);

  // Recording / shutter states
  const [isRecording, setIsRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const [hasRecordedClip, setHasRecordedClip] = useState(false);
  const [flashActive, setFlashActive] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);

  // Right vertical tool rail states
  const [selectedSound, setSelectedSound] = useState<string>(
    initialTemplate?.audioTitle || ''
  );
  const [showSoundPicker, setShowSoundPicker] = useState(false);
  const [effectIdx, setEffectIdx] = useState(0);
  const [timerSetting, setTimerSetting] = useState<0 | 3 | 10>(0);
  const [layoutMode, setLayoutMode] = useState<'none' | 'grid' | 'split'>('none');
  const [ratioMode, setRatioMode] = useState<'FULL' | '9:16' | '4:5'>('FULL');
  const [retouchOn, setRetouchOn] = useState(false);
  const [showTeleprompter, setShowTeleprompter] = useState(false);
  const [teleprompterText, setTeleprompterText] = useState(
    'Hey everyone! Welcome back to BuzzFlick — here are 3 quick things I built this week...'
  );
  const [selectedFilterId, setSelectedFilterId] = useState('orig');
  const [showFiltersTray, setShowFiltersTray] = useState(false);

  // Edit panel (filters / trim / crop-zoom)
  const [showEditPanel, setShowEditPanel] = useState(false);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(15);
  const [zoomScale, setZoomScale] = useState(1);

  // Inline Text Write-Up Overlay + Drag Positioning
  const stageRef = useRef<HTMLDivElement>(null);
  const [overlayText, setOverlayText] = useState('');
  const [overlayStyleId, setOverlayStyleId] = useState('glass');
  const [isEditingText, setIsEditingText] = useState(false);
  const [overlayPos, setOverlayPos] = useState({ x: 50, y: 44 });
  const [isDraggingText, setIsDraggingText] = useState(false);
  const [textGradientIdx, setTextGradientIdx] = useState(0);

  // Reset on open
  useEffect(() => {
    if (!isOpen) return;
    setStep('camera');
    setIsRecording(false);
    setRecordSec(0);
    setCountdown(null);
    setShowSoundPicker(false);
    setShowEditPanel(false);
    setShowFiltersTray(false);
    setIsEditingText(false);
    setOverlayText('');
    setOverlayPos({ x: 50, y: 44 });
    setZoomScale(1);
    setSelectedFilterId('orig');
    setEffectIdx(0);
    setRetouchOn(false);
    setLayoutMode('none');
    setRatioMode('FULL');
    setShowTeleprompter(false);

    if (initialTemplate) {
      setSelectedMediaUrl(initialTemplate.previewVideoUrl);
      setSelectedMediaType('video');
      setSelectedPosterUrl(initialTemplate.thumbnailUrl);
      setSelectedSound(initialTemplate.audioTitle);
      setHasRecordedClip(true);
    } else {
      setSelectedMediaUrl(null);
      setSelectedPosterUrl(undefined);
      setSelectedSound('');
      setHasRecordedClip(false);
    }
  }, [isOpen, initialTemplate]);

  // Attempt real device camera (graceful fallback if denied/unavailable)
  useEffect(() => {
    if (!isOpen || step !== 'camera' || selectedMediaUrl || captureMode === 'TEXT') {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      setHasLiveCamera(false);
      return;
    }

    let cancelled = false;

    const startCamera = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setHasLiveCamera(false);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode },
          audio: false
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        setHasLiveCamera(true);
        if (liveVideoRef.current) {
          liveVideoRef.current.srcObject = stream;
          liveVideoRef.current.play().catch(() => {});
        }
      } catch {
        // Seamless silent fallback to animated live-simulated camera canvas
        if (!cancelled) {
          setHasLiveCamera(false);
        }
      }
    };

    startCamera();

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [isOpen, step, facingMode, selectedMediaUrl, captureMode]);

  // Attach stream if ref mounts right after permission grants
  useEffect(() => {
    if (hasLiveCamera && streamRef.current && liveVideoRef.current) {
      liveVideoRef.current.srcObject = streamRef.current;
      liveVideoRef.current.play().catch(() => {});
    }
  }, [hasLiveCamera]);

  // Recording progress timer
  const maxDurationSec = captureMode === '10m' ? 600 : captureMode === '60s' ? 60 : 15;

  useEffect(() => {
    if (!isRecording) return;
    const id = window.setInterval(() => {
      setRecordSec((prev) => {
        if (prev + 0.2 >= maxDurationSec) {
          setIsRecording(false);
          setHasRecordedClip(true);
          onNotify('Clip captured — tap NEXT to preview');
          return maxDurationSec;
        }
        return Number((prev + 0.2).toFixed(1));
      });
    }, 200);
    return () => window.clearInterval(id);
  }, [isRecording, maxDurationSec, onNotify]);

  // Countdown before shutter fires
  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      setCountdown(null);
      triggerCaptureNow();
      return;
    }
    const id = window.setTimeout(() => setCountdown((c) => (c !== null ? c - 1 : null)), 1000);
    return () => window.clearTimeout(id);
  }, [countdown]);

  if (!isOpen) return null;

  const activeFilter = FILTERS.find((f) => f.id === selectedFilterId) ?? FILTERS[0];
  const activeEffect = EFFECTS[effectIdx];
  const activeTextStyle = TEXT_STYLES.find((s) => s.id === overlayStyleId) ?? TEXT_STYLES[0];

  const computedFilterCss = [
    activeFilter.css !== 'none' ? activeFilter.css : '',
    retouchOn ? 'brightness(1.07) contrast(0.96) saturate(1.08)' : ''
  ]
    .filter(Boolean)
    .join(' ') || 'none';

  const triggerCaptureNow = () => {
    if (captureMode === 'PHOTO') {
      setFlashActive(true);
      setHasRecordedClip(true);
      window.setTimeout(() => setFlashActive(false), 180);
      // Try capturing a still frame if real camera is active
      if (hasLiveCamera && liveVideoRef.current && liveVideoRef.current.videoWidth > 0) {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = liveVideoRef.current.videoWidth;
          canvas.height = liveVideoRef.current.videoHeight;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(liveVideoRef.current, 0, 0);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
            setSelectedMediaUrl(dataUrl);
            setSelectedMediaType('image');
          }
        } catch {
          // fallback silently
        }
      }
      onNotify('Photo captured — tap NEXT to post');
      return;
    }

    if (captureMode === 'TEXT') {
      setIsEditingText(true);
      return;
    }

    // Video record toggle
    if (isRecording) {
      setIsRecording(false);
      setHasRecordedClip(true);
      onNotify(`Recorded ${recordSec.toFixed(1)}s clip`);
    } else {
      setRecordSec(0);
      setIsRecording(true);
    }
  };

  const handleShutterPress = () => {
    if (isRecording) {
      triggerCaptureNow();
      return;
    }
    if (timerSetting > 0 && captureMode !== 'TEXT') {
      setCountdown(timerSetting);
    } else {
      triggerCaptureNow();
    }
  };

  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setSelectedMediaUrl(url);
    setSelectedMediaType(file.type.startsWith('image/') ? 'image' : 'video');
    setSelectedPosterUrl(undefined);
    setHasRecordedClip(true);
    onNotify('Media loaded into studio');
  };

  const handleSaveShot = () => {
    const targetUrl = selectedMediaUrl || FALLBACK_CAMERA_VIDEO;
    const a = document.createElement('a');
    a.href = targetUrl;
    a.download = `buzzflick-capture-${Date.now()}.${selectedMediaType === 'image' ? 'jpg' : 'mp4'}`;
    a.target = '_blank';
    a.click();
    onNotify('Saved to device');
  };

  const handleTextDragMove = (e: React.PointerEvent) => {
    if (!isDraggingText || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = Math.max(14, Math.min(86, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(16, Math.min(72, ((e.clientY - rect.top) / rect.height) * 100));
    setOverlayPos({ x, y });
  };

  const payloadForPublish: CapturedMediaPayload = {
    mediaUrl: selectedMediaUrl || FALLBACK_CAMERA_VIDEO,
    mediaType:
      captureMode === 'TEXT' && !selectedMediaUrl
        ? 'text'
        : selectedMediaUrl
        ? selectedMediaType
        : 'video',
    posterUrl: selectedPosterUrl || FALLBACK_CAMERA_POSTER,
    filterCss: computedFilterCss,
    filterName: activeFilter.name,
    zoomScale,
    audioTitle: selectedSound || `Original Sound - ${currentUser.name}`,
    overlayText: overlayText.trim() || undefined,
    overlayStyleClass: activeTextStyle.className,
    overlayPos,
    textGradientClass: TEXT_CANVAS_GRADIENTS[textGradientIdx],
    initialCaption: initialTemplate?.defaultCaption,
    initialHashtags: initialTemplate?.defaultHashtags
  };

  const rightRailTools = [
    {
      id: 'flip',
      label: 'Flip',
      icon: <RefreshCw className="w-[19px] h-[19px]" />,
      active: false,
      onClick: () => {
        setFacingMode((f) => (f === 'user' ? 'environment' : 'user'));
        onNotify(`Camera: ${facingMode === 'user' ? 'Rear' : 'Front'}`);
      }
    },
    {
      id: 'effects',
      label: activeEffect.id === 'none' ? 'Effects' : activeEffect.label.split(' ')[0],
      icon: <Sparkles className="w-[19px] h-[19px]" />,
      active: activeEffect.id !== 'none',
      onClick: () => {
        const next = (effectIdx + 1) % EFFECTS.length;
        setEffectIdx(next);
        onNotify(`Effect: ${EFFECTS[next].label}`);
      }
    },
    {
      id: 'timer',
      label: timerSetting === 0 ? 'Timer' : `${timerSetting}s`,
      icon: <Timer className="w-[19px] h-[19px]" />,
      active: timerSetting > 0,
      onClick: () => {
        const next = timerSetting === 0 ? 3 : timerSetting === 3 ? 10 : 0;
        setTimerSetting(next);
        onNotify(next === 0 ? 'Timer off' : `Timer set to ${next}s`);
      }
    },
    {
      id: 'layout',
      label: layoutMode === 'none' ? 'Layout' : layoutMode === 'grid' ? 'Grid' : 'Split',
      icon: <LayoutGrid className="w-[19px] h-[19px]" />,
      active: layoutMode !== 'none',
      onClick: () => {
        setLayoutMode((m) => (m === 'none' ? 'grid' : m === 'grid' ? 'split' : 'none'));
      }
    },
    {
      id: 'ratio',
      label: ratioMode,
      icon: <Ratio className="w-[19px] h-[19px]" />,
      active: ratioMode !== 'FULL',
      onClick: () => {
        setRatioMode((r) => (r === 'FULL' ? '9:16' : r === '9:16' ? '4:5' : 'FULL'));
      }
    },
    {
      id: 'retouch',
      label: 'Retouch',
      icon: <Wand2 className="w-[19px] h-[19px]" />,
      active: retouchOn,
      onClick: () => {
        setRetouchOn((r) => !r);
        onNotify(!retouchOn ? 'Retouch enabled' : 'Retouch off');
      }
    },
    {
      id: 'prompt',
      label: 'Script',
      icon: <ScrollText className="w-[19px] h-[19px]" />,
      active: showTeleprompter,
      onClick: () => setShowTeleprompter((s) => !s)
    },
    {
      id: 'filters',
      label: 'Filters',
      icon: <SlidersHorizontal className="w-[19px] h-[19px]" />,
      active: showFiltersTray || selectedFilterId !== 'orig',
      onClick: () => {
        setShowEditPanel(false);
        setShowSoundPicker(false);
        setShowFiltersTray((s) => !s);
      }
    }
  ];

  const recordPct = Math.min(100, (recordSec / maxDurationSec) * 100);
  const ringCircumference = 2 * Math.PI * 33;

  return (
    <div
      className="fixed md:absolute inset-0 w-[100vw] h-[100dvh] md:w-full md:h-full z-[55] bg-black overflow-hidden select-none"
      role="dialog"
      aria-modal="true"
      aria-label="BuzzFlick Camera Studio"
    >
      {step === 'publish' ? (
        <PostPublishScreen
          media={payloadForPublish}
          currentUser={currentUser}
          draftsCount={draftsCount}
          onBack={() => setStep('camera')}
          onSaveDraft={onSaveDraft}
          onPublish={(vid) => {
            onPublish(vid);
            onClose();
          }}
          onNotify={onNotify}
        />
      ) : (
        /* ==================== FULL-SCREEN EDGE-TO-EDGE CAMERA STAGE ==================== */
        <div
          ref={stageRef}
          onPointerMove={handleTextDragMove}
          onPointerUp={() => setIsDraggingText(false)}
          onPointerCancel={() => setIsDraggingText(false)}
          className="relative w-full h-full overflow-hidden bg-black"
        >
          {/* FULL-BLEED MEDIA LAYER (Zero blank space / zero margins) */}
          {captureMode === 'TEXT' && !selectedMediaUrl ? (
            <div
              onClick={() => setTextGradientIdx((i) => (i + 1) % TEXT_CANVAS_GRADIENTS.length)}
              className={`absolute inset-0 w-full h-full transition-all duration-500 ${TEXT_CANVAS_GRADIENTS[textGradientIdx]}`}
            />
          ) : selectedMediaUrl ? (
            selectedMediaType === 'image' ? (
              <img
                src={selectedMediaUrl}
                alt="Selected capture"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-150"
                style={{ filter: computedFilterCss, transform: `scale(${zoomScale})` }}
              />
            ) : (
              <video
                key={selectedMediaUrl}
                src={selectedMediaUrl}
                poster={selectedPosterUrl}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-150"
                style={{ filter: computedFilterCss, transform: `scale(${zoomScale})` }}
                autoPlay
                loop
                muted
                playsInline
              />
            )
          ) : hasLiveCamera ? (
            <video
              ref={liveVideoRef}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-150"
              style={{
                filter: computedFilterCss,
                transform: `${facingMode === 'user' ? 'scaleX(-1) ' : ''}scale(${zoomScale})`
              }}
              autoPlay
              muted
              playsInline
            />
          ) : (
            /* Seamless animated live-simulated camera fallback */
            <video
              src={FALLBACK_CAMERA_VIDEO}
              poster={FALLBACK_CAMERA_POSTER}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-150"
              style={{ filter: computedFilterCss, transform: `scale(${zoomScale})` }}
              autoPlay
              loop
              muted
              playsInline
            />
          )}

          {/* Subtle top & bottom gradient scrims for crisp floating icon legibility */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/60 via-black/20 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

          {/* ACTIVE VISUAL EFFECTS OVERLAYS */}
          {activeEffect.id === 'glow' && (
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#00F0FF]/18 via-transparent to-[#FFB800]/20 mix-blend-screen" />
          )}
          {activeEffect.id === 'vignette' && (
            <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_130px_rgba(0,0,0,0.85)]" />
          )}
          {activeEffect.id === 'neon' && (
            <div className="pointer-events-none absolute inset-2 rounded-2xl border-2 border-[#00F0FF]/75 shadow-[0_0_24px_rgba(0,240,255,0.5),inset_0_0_24px_rgba(255,184,0,0.25)]" />
          )}

          {/* LAYOUT GUIDES */}
          {layoutMode === 'grid' && (
            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
              {Array.from({ length: 9 }).map((_, idx) => (
                <div key={idx} className="border border-white/20" />
              ))}
            </div>
          )}
          {layoutMode === 'split' && (
            <div className="pointer-events-none absolute inset-0 flex">
              <div className="w-1/2 h-full border-r border-dashed border-[#00F0FF]/60" />
            </div>
          )}

          {/* SUBTLE RATIO FRAME GUIDE */}
          {ratioMode === '4:5' && (
            <div className="pointer-events-none absolute inset-x-3 top-20 bottom-44 border border-dashed border-white/40 rounded-xl" />
          )}

          {/* PHOTO SHUTTER FLASH */}
          {flashActive && (
            <div className="pointer-events-none absolute inset-0 bg-white z-40" />
          )}

          {/* COUNTDOWN OVERLAY */}
          {countdown !== null && (
            <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center bg-black/25">
              <span className="text-white font-black text-8xl drop-shadow-[0_0_30px_rgba(0,240,255,0.85)] animate-ping">
                {countdown}
              </span>
            </div>
          )}

          {/* RECORDING TOP PROGRESS LINE */}
          {isRecording && (
            <div className="absolute top-0 inset-x-0 h-1 bg-white/20 z-30">
              <div
                className="h-full bg-gradient-to-r from-[#00F0FF] to-[#FF2A5F] transition-all duration-200"
                style={{ width: `${recordPct}%` }}
              />
            </div>
          )}

          {/* TOP OVERLAY: Left Close X + Centered Add Sound Pill */}
          <div className="absolute top-0 inset-x-0 z-25 flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))]">
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-black/35 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/55 active:scale-95 transition-all"
              aria-label="Close camera"
            >
              <X className="w-5 h-5 stroke-[2.5] drop-shadow" />
            </button>

            <button
              type="button"
              onClick={() => {
                setShowEditPanel(false);
                setShowFiltersTray(false);
                setShowSoundPicker((s) => !s);
              }}
              className="max-w-[58%] flex items-center gap-2 px-4 py-2 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/15 text-white text-xs font-bold shadow-lg active:scale-95 transition-all"
            >
              <Music className="w-3.5 h-3.5 text-[#00F0FF] shrink-0" />
              <span className="truncate">{selectedSound || 'Add sound'}</span>
            </button>

            {/* Right spacer to keep Add Sound centered (tool rail floats right below) */}
            <div className="w-10 h-10 shrink-0" aria-hidden="true" />
          </div>

          {/* RECORDING TIMER PILL */}
          {(isRecording || hasRecordedClip) && (
            <div className="absolute top-[max(3.9rem,calc(env(safe-area-inset-top)+2.9rem))] left-4 z-25 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-white text-[11px] font-mono font-bold">
              <span
                className={`w-2 h-2 rounded-full ${
                  isRecording ? 'bg-[#FF2A5F] animate-pulse' : 'bg-[#00F0FF]'
                }`}
              />
              <span>{isRecording ? `${recordSec.toFixed(1)}s` : 'Ready'}</span>
              {selectedMediaUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMediaUrl(null);
                    setHasRecordedClip(false);
                    setRecordSec(0);
                  }}
                  className="ml-1 text-white/60 hover:text-white"
                  aria-label="Clear uploaded media"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          )}

          {/* TELEPROMPTER FLOATING CARD */}
          {showTeleprompter && (
            <div className="absolute top-[max(4.3rem,calc(env(safe-area-inset-top)+3.3rem))] left-4 right-16 z-25 rounded-2xl bg-black/60 backdrop-blur-md border border-[#00F0FF]/35 p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#00F0FF]">
                  Teleprompter
                </span>
                <button
                  type="button"
                  onClick={() => setShowTeleprompter(false)}
                  className="text-white/60 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <textarea
                value={teleprompterText}
                onChange={(e) => setTeleprompterText(e.target.value)}
                rows={3}
                className="w-full bg-transparent text-white text-xs leading-relaxed focus:outline-none resize-none"
              />
            </div>
          )}

          {/* RIGHT VERTICAL TOOL RAIL */}
          <div className="absolute right-2.5 top-[max(3.8rem,calc(env(safe-area-inset-top)+2.8rem))] z-25 flex flex-col items-center gap-2.5">
            {rightRailTools.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={tool.onClick}
                className="flex flex-col items-center gap-0.5 active:scale-90 transition-transform group"
                aria-label={tool.label}
              >
                <div
                  className={`transition-colors drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] ${
                    tool.active ? 'text-[#00F0FF]' : 'text-white group-hover:text-[#00F0FF]'
                  }`}
                >
                  {tool.icon}
                </div>
                <span
                  className={`text-[9px] font-semibold leading-none drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] ${
                    tool.active ? 'text-[#00F0FF]' : 'text-white/90'
                  }`}
                >
                  {tool.label}
                </span>
              </button>
            ))}
          </div>

          {/* DRAGGABLE TEXT OVERLAY RIGHT ON FRAME */}
          {overlayText.trim() && !isEditingText && (
            <div
              onPointerDown={(e) => {
                e.stopPropagation();
                setIsDraggingText(true);
              }}
              onDoubleClick={() => setIsEditingText(true)}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20 cursor-move touch-none max-w-[78%]"
              style={{ left: `${overlayPos.x}%`, top: `${overlayPos.y}%` }}
              title="Drag to position • Double tap to edit"
            >
              <div
                className={`px-4 py-2 rounded-2xl font-bold text-base text-center break-words shadow-2xl ${activeTextStyle.className}`}
              >
                {overlayText}
              </div>
            </div>
          )}

          {/* INLINE TEXT WRITE-UP OVERLAY EDITOR */}
          {isEditingText && (
            <div className="absolute inset-0 z-35 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center p-6 gap-4">
              <p className="text-white/70 text-[11px] font-semibold">
                Type overlay text — drag it anywhere on the frame after tapping Done
              </p>
              <input
                type="text"
                autoFocus
                value={overlayText}
                onChange={(e) => setOverlayText(e.target.value.slice(0, 90))}
                placeholder="Write something..."
                className={`w-full max-w-[320px] px-4 py-3 rounded-2xl font-bold text-lg text-center focus:outline-none ${activeTextStyle.className}`}
              />
              <div className="flex items-center gap-2.5">
                {TEXT_STYLES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setOverlayStyleId(st.id)}
                    className={`w-7 h-7 rounded-full border-2 transition-transform ${st.dot} ${
                      overlayStyleId === st.id ? 'border-white scale-115' : 'border-white/25 opacity-75'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-3 pt-1">
                {overlayText && (
                  <button
                    type="button"
                    onClick={() => {
                      setOverlayText('');
                      setIsEditingText(false);
                    }}
                    className="px-4 py-2 rounded-full bg-white/10 text-white text-xs font-semibold"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsEditingText(false)}
                  className="px-6 py-2 rounded-full bg-[#00F0FF] text-black text-xs font-black shadow-lg"
                >
                  Done
                </button>
              </div>
            </div>
          )}

          {/* SOUND PICKER OVERLAY SHEET */}
          {showSoundPicker && (
            <div className="absolute inset-x-3 bottom-44 z-35 rounded-2xl bg-[#0D0D13]/95 backdrop-blur-2xl border border-white/15 p-3.5 shadow-2xl space-y-2 animate-studio-in">
              <div className="flex items-center justify-between pb-1">
                <span className="text-white font-bold text-xs flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-[#00F0FF]" />
                  Choose a Sound
                </span>
                <button
                  type="button"
                  onClick={() => setShowSoundPicker(false)}
                  className="text-white/60 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="max-h-44 overflow-y-auto no-scrollbar space-y-1">
                {SOUNDS.map((sound) => {
                  const active = selectedSound === sound.title;
                  return (
                    <button
                      key={sound.id}
                      type="button"
                      onClick={() => {
                        setSelectedSound(sound.title);
                        setShowSoundPicker(false);
                        onNotify(`Sound added: ${sound.title.split(' - ')[0]}`);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-colors ${
                        active ? 'bg-[#00F0FF]/15 border border-[#00F0FF]/40' : 'hover:bg-white/8'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="text-white text-xs font-semibold truncate">{sound.title}</p>
                        <p className="text-white/45 text-[10px]">
                          {sound.artist} • {sound.duration}
                        </p>
                      </div>
                      {active && <Check className="w-4 h-4 text-[#00F0FF] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* FILTERS QUICK TRAY */}
          {showFiltersTray && (
            <div className="absolute inset-x-3 bottom-44 z-35 rounded-2xl bg-[#0D0D13]/90 backdrop-blur-xl border border-white/15 p-3 shadow-2xl animate-studio-in">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white text-xs font-bold">Color Filters</span>
                <button
                  type="button"
                  onClick={() => setShowFiltersTray(false)}
                  className="text-white/60 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar">
                {FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSelectedFilterId(f.id)}
                    className="flex flex-col items-center gap-1 shrink-0"
                  >
                    <div
                      className={`w-11 h-11 rounded-xl bg-gradient-to-br ${f.swatch} border-2 transition-transform ${
                        selectedFilterId === f.id ? 'border-[#00F0FF] scale-105' : 'border-white/20'
                      }`}
                    />
                    <span
                      className={`text-[10px] font-semibold ${
                        selectedFilterId === f.id ? 'text-[#00F0FF]' : 'text-white/75'
                      }`}
                    >
                      {f.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* EDIT PANEL (Filters / Trim / Crop Zoom) */}
          {showEditPanel && (
            <div className="absolute inset-x-3 bottom-44 z-35 rounded-2xl bg-[#0D0D13]/94 backdrop-blur-2xl border border-white/15 p-3.5 shadow-2xl space-y-3 animate-studio-in">
              <div className="flex items-center justify-between">
                <span className="text-white text-xs font-bold flex items-center gap-1.5">
                  <Scissors className="w-3.5 h-3.5 text-[#FFB800]" />
                  Edit Clip
                </span>
                <button
                  type="button"
                  onClick={() => setShowEditPanel(false)}
                  className="px-2.5 py-0.5 rounded-full bg-white/10 text-white text-[10px] font-bold"
                >
                  Done
                </button>
              </div>

              {/* Filter row */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSelectedFilterId(f.id)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap border ${
                      selectedFilterId === f.id
                        ? 'bg-[#00F0FF] border-[#00F0FF] text-black'
                        : 'bg-white/6 border-white/10 text-white/75'
                    }`}
                  >
                    {f.name}
                  </button>
                ))}
              </div>

              {/* Trim sliders */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[10px] text-white/65 font-mono">
                  <span>Trim range</span>
                  <span>
                    {trimStart}s – {trimEnd}s
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="range"
                    min={0}
                    max={Math.max(1, trimEnd - 1)}
                    value={trimStart}
                    onChange={(e) => setTrimStart(Number(e.target.value))}
                    className="accent-[#FFB800]"
                  />
                  <input
                    type="range"
                    min={trimStart + 1}
                    max={60}
                    value={trimEnd}
                    onChange={(e) => setTrimEnd(Number(e.target.value))}
                    className="accent-[#00F0FF]"
                  />
                </div>
              </div>

              {/* Crop / Zoom slider */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10px] text-white/65 font-mono">
                  <span>Crop / Zoom</span>
                  <span>{zoomScale.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={1.6}
                  step={0.05}
                  value={zoomScale}
                  onChange={(e) => setZoomScale(Number(e.target.value))}
                  className="w-full accent-[#00F0FF]"
                />
              </div>
            </div>
          )}

          {/* BOTTOM CAMERA BAR (Direct over live feed; ZERO LIVE / CAMERA / CREATE labels) */}
          <div className="absolute inset-x-0 bottom-0 z-25 flex flex-col gap-3 px-4 pb-[max(0.95rem,env(safe-area-inset-bottom))]">
            {/* Mode / Duration Selector */}
            <div className="flex items-center justify-center gap-4">
              {CAMERA_MODES.map((m) => {
                const active = captureMode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setCaptureMode(m);
                      setIsRecording(false);
                      if (m === 'TEXT' && !overlayText) {
                        setIsEditingText(true);
                      }
                    }}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide transition-all drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] ${
                      active
                        ? 'bg-white text-black shadow-md'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    {m}
                  </button>
                );
              })}
            </div>

            {/* Capture Row: Gallery Upload | Circular Shutter | Quick Lens/Filter Thumbnails */}
            <div className="flex items-center justify-between px-2">
              {/* Left: Gallery Upload Button */}
              <label className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform w-20">
                <div className="w-11 h-11 rounded-xl border-2 border-white/80 overflow-hidden bg-zinc-900/80 backdrop-blur-md flex items-center justify-center shadow-lg">
                  {selectedMediaUrl && selectedMediaType === 'image' ? (
                    <img
                      src={selectedMediaUrl}
                      alt="Uploaded"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-5 h-5 text-white" />
                  )}
                </div>
                <span className="text-[10px] font-semibold text-white drop-shadow">Upload</span>
                <input
                  type="file"
                  accept="video/*,image/*"
                  onChange={handleGalleryUpload}
                  className="hidden"
                />
              </label>

              {/* Center: Circular Shutter Button with Progress Arc */}
              <button
                type="button"
                onClick={handleShutterPress}
                className="relative w-[76px] h-[76px] flex items-center justify-center active:scale-95 transition-transform"
                aria-label={isRecording ? 'Stop recording' : 'Capture'}
              >
                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 76 76">
                  <circle
                    cx="38"
                    cy="38"
                    r="33"
                    fill="none"
                    stroke="rgba(255,255,255,0.45)"
                    strokeWidth="4.5"
                  />
                  {isRecording && (
                    <circle
                      cx="38"
                      cy="38"
                      r="33"
                      fill="none"
                      stroke="#00F0FF"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringCircumference * (1 - recordPct / 100)}
                    />
                  )}
                </svg>
                <div
                  className={`transition-all duration-200 shadow-lg ${
                    captureMode === 'PHOTO'
                      ? 'w-[56px] h-[56px] rounded-full bg-white'
                      : captureMode === 'TEXT'
                      ? 'w-[56px] h-[56px] rounded-full bg-gradient-to-br from-[#00F0FF] to-[#FFB800] flex items-center justify-center text-black'
                      : isRecording
                      ? 'w-7 h-7 rounded-lg bg-[#FF2A5F]'
                      : 'w-[56px] h-[56px] rounded-full bg-[#FF2A5F]'
                  }`}
                >
                  {captureMode === 'TEXT' && <Type className="w-6 h-6 stroke-[2.6]" />}
                </div>
              </button>

              {/* Right: Quick Side Lens / Filter Thumbnails */}
              <div className="flex items-center justify-end gap-1.5 w-20">
                {FILTERS.slice(1, 4).map((lens) => {
                  const active = selectedFilterId === lens.id;
                  return (
                    <button
                      key={lens.id}
                      type="button"
                      onClick={() =>
                        setSelectedFilterId(active ? 'orig' : lens.id)
                      }
                      title={`${lens.name} lens`}
                      className={`w-6 h-6 rounded-full bg-gradient-to-br ${lens.swatch} border-2 shadow-md transition-transform ${
                        active ? 'border-[#00F0FF] scale-120' : 'border-white/75 opacity-85 hover:opacity-100'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* CLEAN BOTTOM ACTION BAR (Replaces LIVE / CAMERA / CREATE labels) */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setShowSoundPicker(false);
                  setShowFiltersTray(false);
                  setShowEditPanel((s) => !s);
                }}
                className={`flex-1 py-2.5 rounded-xl backdrop-blur-md border text-[11px] font-bold flex items-center justify-center gap-1 active:scale-95 transition-all ${
                  showEditPanel
                    ? 'bg-[#FFB800]/25 border-[#FFB800] text-[#FFB800]'
                    : 'bg-black/45 border-white/15 text-white hover:bg-black/65'
                }`}
              >
                <Scissors className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowEditPanel(false);
                  setShowSoundPicker(false);
                  setShowFiltersTray(false);
                  setIsEditingText(true);
                }}
                className={`flex-1 py-2.5 rounded-xl backdrop-blur-md border text-[11px] font-bold flex items-center justify-center gap-1 active:scale-95 transition-all ${
                  overlayText
                    ? 'bg-[#00F0FF]/20 border-[#00F0FF]/60 text-[#00F0FF]'
                    : 'bg-black/45 border-white/15 text-white hover:bg-black/65'
                }`}
              >
                <Type className="w-3.5 h-3.5" />
                <span>Text</span>
              </button>

              <button
                type="button"
                onClick={handleSaveShot}
                className="flex-1 py-2.5 rounded-xl bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/15 text-white text-[11px] font-bold flex items-center justify-center gap-1 active:scale-95 transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsRecording(false);
                  setStep('publish');
                }}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00F0FF] to-[#4D8BFF] text-black font-black text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 shadow-[0_0_20px_rgba(0,240,255,0.45)] hover:shadow-[0_0_28px_rgba(0,240,255,0.65)] active:scale-95 transition-all shrink-0"
              >
                <span>NEXT</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[2.8]" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
