import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, Mic, MicOff, Phone, PhoneOff, X } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { buildTelHref } from '../lib/ohConfig';

type VoiceStatus = 'idle' | 'connecting' | 'connected' | 'error';

function downsampleBuffer(
  buffer: Float32Array,
  inputSampleRate: number,
  targetSampleRate: number
): Float32Array {
  if (inputSampleRate === targetSampleRate) {
    return buffer;
  }
  const ratio = inputSampleRate / targetSampleRate;
  const newLength = Math.max(1, Math.round(buffer.length / ratio));
  const result = new Float32Array(newLength);
  let offsetResult = 0;
  let offsetBuffer = 0;
  while (offsetResult < result.length) {
    const nextOffsetBuffer = Math.round((offsetResult + 1) * ratio);
    let accum = 0;
    let count = 0;
    for (let i = offsetBuffer; i < nextOffsetBuffer && i < buffer.length; i++) {
      accum += buffer[i];
      count++;
    }
    result[offsetResult] = count > 0 ? accum / count : 0;
    offsetResult++;
    offsetBuffer = nextOffsetBuffer;
  }
  return result;
}

function float32ToPcm16Base64(float32: Float32Array): string {
  const pcm16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const clamped = Math.max(-1, Math.min(1, float32[i]));
    pcm16[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  const bytes = new Uint8Array(pcm16.buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64Pcm16ToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const pcm16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(pcm16.length);
  for (let i = 0; i < pcm16.length; i++) {
    float32[i] = pcm16[i] / 32768;
  }
  return float32;
}

export const VoiceExpertWidget: React.FC = () => {
  const { details } = useSiteConfig();
  const [launcherDismissed, setLauncherDismissed] = useState(false);
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [transcriptLine, setTranscriptLine] = useState<string>('');
  const [avatarFailed, setAvatarFailed] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const isMutedRef = useRef<boolean>(false);
  const speakingTimeoutRef = useRef<number | null>(null);

  const line1 = details.voiceWidget.line1.trim();
  const effectiveBusinessName = details.businessName.trim() || 'Your business name';
  const businessNameLine =
    details.voiceWidget.businessNameLine.trim() || effectiveBusinessName;
  const roleLabelLine = details.voiceWidget.roleLabelLine.trim() || 'Team Expert';
  const rawAvatar = details.voiceWidget.avatarImage.trim();
  const showAvatar = Boolean(rawAvatar);
  const avatarSrc = avatarFailed && rawAvatar !== '/placeholder.svg' ? '/placeholder.svg' : rawAvatar;
  const avatarAlt = details.voiceWidget.avatarAlt.trim() || roleLabelLine;
  const fallbackPhone = details.header.phoneNumber.trim();
  const fallbackTelHref = buildTelHref(details.header.phoneLink, fallbackPhone);

  useEffect(() => {
    setAvatarFailed(false);
  }, [rawAvatar]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  const clearAudioPlayback = useCallback(() => {
    activeSourcesRef.current.forEach((source) => {
      try {
        source.stop();
      } catch {
        // Ignore already stopped sources
      }
    });
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    setIsSpeaking(false);
  }, []);

  const stopVoiceSession = useCallback(() => {
    if (speakingTimeoutRef.current !== null) {
      window.clearTimeout(speakingTimeoutRef.current);
      speakingTimeoutRef.current = null;
    }

    clearAudioPlayback();

    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch {
        // Ignore
      }
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => undefined);
      inputCtxRef.current = null;
    }

    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => undefined);
      outputCtxRef.current = null;
    }

    if (wsRef.current) {
      try {
        if (
          wsRef.current.readyState === WebSocket.OPEN ||
          wsRef.current.readyState === WebSocket.CONNECTING
        ) {
          wsRef.current.close();
        }
      } catch {
        // Ignore
      }
      wsRef.current = null;
    }

    setStatus('idle');
    setIsMuted(false);
    setIsSpeaking(false);
  }, [clearAudioPlayback]);

  useEffect(() => {
    return () => {
      stopVoiceSession();
    };
  }, [stopVoiceSession]);

  const playOutputChunk = useCallback((base64Audio: string) => {
    const ctx = outputCtxRef.current;
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => undefined);
    }

    const float32 = base64Pcm16ToFloat32(base64Audio);
    if (float32.length === 0) return;

    const audioBuffer = ctx.createBuffer(1, float32.length, 24000);
    audioBuffer.copyToChannel(new Float32Array(float32), 0);

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);

    const now = ctx.currentTime;
    if (nextStartTimeRef.current < now) {
      nextStartTimeRef.current = now + 0.02;
    }

    const startTime = nextStartTimeRef.current;
    source.start(startTime);
    nextStartTimeRef.current = startTime + audioBuffer.duration;

    activeSourcesRef.current.add(source);
    setIsSpeaking(true);

    if (speakingTimeoutRef.current !== null) {
      window.clearTimeout(speakingTimeoutRef.current);
    }
    const msUntilEnd = Math.max(120, (nextStartTimeRef.current - ctx.currentTime) * 1000 + 120);
    speakingTimeoutRef.current = window.setTimeout(() => {
      if (activeSourcesRef.current.size === 0) {
        setIsSpeaking(false);
      }
    }, msUntilEnd);

    source.onended = () => {
      activeSourcesRef.current.delete(source);
      if (activeSourcesRef.current.size === 0) {
        setIsSpeaking(false);
      }
    };
  }, []);

  const startVoiceSession = useCallback(async () => {
    if (status === 'connecting' || status === 'connected') {
      stopVoiceSession();
      return;
    }

    setErrorMsg(null);
    setTranscriptLine('');
    setStatus('connecting');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus('error');
      setErrorMsg('Microphone access is not supported in this browser.');
      return;
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;
    } catch {
      setStatus('error');
      setErrorMsg('Microphone permission is required to talk with an expert.');
      return;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const inputCtx = new AudioCtx({ sampleRate: 16000 });
      const outputCtx = new AudioCtx({ sampleRate: 24000 });
      inputCtxRef.current = inputCtx;
      outputCtxRef.current = outputCtx;

      if (inputCtx.state === 'suspended') await inputCtx.resume();
      if (outputCtx.state === 'suspended') await outputCtx.resume();

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/live`);
      wsRef.current = ws;

      ws.onopen = () => {
        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;

        processor.onaudioprocess = (e) => {
          if (isMutedRef.current) return;
          if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;

          const inputData = e.inputBuffer.getChannelData(0);
          const downsampled = downsampleBuffer(inputData, inputCtx.sampleRate, 16000);
          const base64 = float32ToPcm16Base64(downsampled);
          wsRef.current.send(JSON.stringify({ audio: base64 }));
        };

        source.connect(processor);
        processor.connect(inputCtx.destination);
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data) as {
            ready?: boolean;
            audio?: string;
            interrupted?: boolean;
            inputTranscript?: string;
            outputTranscript?: string;
            error?: string;
          };

          if (msg.error) {
            setErrorMsg(msg.error);
            stopVoiceSession();
            setStatus('error');
            return;
          }

          if (msg.ready) {
            setStatus('connected');
          }

          if (msg.interrupted) {
            clearAudioPlayback();
          }

          if (msg.audio) {
            setStatus('connected');
            playOutputChunk(msg.audio);
          }

          if (msg.outputTranscript) {
            setTranscriptLine(msg.outputTranscript.trim());
          } else if (msg.inputTranscript) {
            setTranscriptLine(`You: ${msg.inputTranscript.trim()}`);
          }
        } catch {
          // Ignore invalid JSON frames
        }
      };

      ws.onerror = () => {
        setErrorMsg('Unable to reach voice server.');
        stopVoiceSession();
        setStatus('error');
      };

      ws.onclose = () => {
        if (wsRef.current === ws) {
          stopVoiceSession();
        }
      };
    } catch {
      setErrorMsg('Could not initialize audio session.');
      stopVoiceSession();
      setStatus('error');
    }
  }, [clearAudioPlayback, playOutputChunk, status, stopVoiceSession]);

  const handleOpenVoiceModal = () => {
    setLauncherDismissed(false);
    setVoiceModalOpen(true);
  };

  const handleCloseVoiceModal = () => {
    stopVoiceSession();
    setErrorMsg(null);
    setTranscriptLine('');
    setVoiceModalOpen(false);
  };

  const handleDismissLauncher = () => {
    handleCloseVoiceModal();
    setLauncherDismissed(true);
  };

  const badgeLabel =
    status === 'connected'
      ? isSpeaking
        ? 'SPEAKING'
        : 'LIVE VOICE'
      : status === 'connecting'
        ? 'CONNECTING'
        : 'LIVE EXPERT';

  const statusText =
    status === 'connecting'
      ? 'Connecting to an expert...'
      : status === 'connected'
        ? isMuted
          ? 'Microphone muted — tap mic to end'
          : isSpeaking
            ? `${roleLabelLine} is speaking...`
            : 'Listening... Tap mic to end'
        : 'Tap to start a voice chat';

  if (launcherDismissed && !voiceModalOpen) {
    return (
      <div className="voice-widget-root" aria-live="polite">
        <button
          type="button"
          className="voice-mini-pill"
          onClick={handleOpenVoiceModal}
          aria-label="Talk With an Expert"
        >
          <span className="voice-btn-dot" aria-hidden="true">
            <span className="voice-btn-dot-core" />
          </span>
          <span>Talk With an Expert</span>
        </button>
      </div>
    );
  }

  return (
    <div
      className={`voice-widget-root ${voiceModalOpen ? 'is-modal-open' : ''}`}
      aria-live="polite"
    >
      {voiceModalOpen && (
        <section
          className="voice-chat-card"
          role="dialog"
          aria-label={`Voice chat with ${roleLabelLine}`}
        >
          <div className="voice-chat-header">
            <div className="voice-chat-identity">
              {showAvatar && (
                <div className="voice-chat-avatar-wrap">
                  <img
                    src={avatarSrc}
                    alt={avatarAlt}
                    className="voice-chat-avatar"
                    onError={() => setAvatarFailed(true)}
                  />
                  <span className="voice-chat-avatar-dot" aria-hidden="true" />
                </div>
              )}
              <div className="voice-chat-titles">
                <div className="voice-chat-name">{roleLabelLine}</div>
                <div className="voice-chat-company">{businessNameLine}</div>
              </div>
            </div>

            <div className="voice-chat-header-actions">
              <span className={`voice-mode-badge ${status === 'connected' ? 'is-live' : ''}`}>
                {badgeLabel}
              </span>
              <button
                type="button"
                className="voice-dark-close"
                onClick={handleCloseVoiceModal}
                aria-label="Close voice chat"
              >
                <X size={16} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="voice-chat-stage">
            <button
              type="button"
              className={`voice-mic-circle ${
                status === 'connected' ? 'is-active' : ''
              } ${isSpeaking ? 'is-speaking' : ''}`}
              onClick={startVoiceSession}
              aria-label={
                status === 'connected' ? 'End voice chat' : 'Tap to start a voice chat'
              }
            >
              {status === 'connecting' ? (
                <Loader2 size={32} strokeWidth={1.9} className="voice-spin" aria-hidden="true" />
              ) : (
                <Mic size={32} strokeWidth={1.9} aria-hidden="true" />
              )}
            </button>

            <p className="voice-chat-prompt">{statusText}</p>

            {transcriptLine && status === 'connected' && (
              <p className="voice-chat-transcript">{transcriptLine}</p>
            )}

            {status === 'connected' && (
              <div className="voice-active-controls">
                <button
                  type="button"
                  className={`voice-control-chip ${isMuted ? 'is-muted' : ''}`}
                  onClick={() => setIsMuted((prev) => !prev)}
                >
                  {isMuted ? (
                    <>
                      <MicOff size={14} strokeWidth={2} aria-hidden="true" />
                      <span>Unmute</span>
                    </>
                  ) : (
                    <>
                      <Mic size={14} strokeWidth={2} aria-hidden="true" />
                      <span>Mute</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="voice-control-chip is-end"
                  onClick={stopVoiceSession}
                >
                  <PhoneOff size={14} strokeWidth={2} aria-hidden="true" />
                  <span>End</span>
                </button>
              </div>
            )}

            {errorMsg && (
              <div className="voice-chat-error" role="alert">
                <span>{errorMsg}</span>
                {fallbackPhone && fallbackTelHref && (
                  <a href={fallbackTelHref} className="voice-error-call">
                    <Phone size={12} strokeWidth={2} aria-hidden="true" />
                    <span>Call {fallbackPhone}</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      <div
        className={`voice-launcher-card ${voiceModalOpen ? 'is-under-modal' : ''} ${
          !showAvatar ? 'no-avatar' : ''
        }`}
      >
        <button
          type="button"
          className="voice-launcher-close"
          onClick={handleDismissLauncher}
          aria-label="Minimize expert widget"
        >
          <X size={15} strokeWidth={2} aria-hidden="true" />
        </button>

        {showAvatar && (
          <div className="voice-launcher-photo-wrap">
            <img
              src={avatarSrc}
              alt={avatarAlt}
              className="voice-launcher-photo"
              onError={() => setAvatarFailed(true)}
            />
          </div>
        )}

        <div className="voice-launcher-body">
          <div className="voice-online-row">
            <span className="voice-online-halo" aria-hidden="true">
              <span className="voice-online-core" />
            </span>
            <span>Online now</span>
          </div>

          <div className="voice-launcher-role">
            {line1 && (
              <>
                {line1}
                <br />
              </>
            )}
            {businessNameLine}
          </div>

          <div className="voice-launcher-name">{roleLabelLine}</div>

          <button
            type="button"
            className="voice-launcher-cta"
            onClick={handleOpenVoiceModal}
          >
            <span>Talk With an Expert</span>
            <span className="voice-btn-dot" aria-hidden="true">
              <span className="voice-btn-dot-core" />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
