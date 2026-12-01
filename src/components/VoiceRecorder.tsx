import React, { useEffect, useRef, useState } from 'react';
import { Mic, Play, Square, Trash2 } from 'lucide-react';
import { deleteRecording, getRecording, saveRecording, StoredRecording } from '../utils/storage';

interface VoiceRecorderProps {
  verseKey: string;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({ verseKey }) => {
  const [stored, setStored] = useState<StoredRecording | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPlayingBack, setIsPlayingBack] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [awaitingMicConsent, setAwaitingMicConsent] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const activeStreamRef = useRef<MediaStream | null>(null);
  const micConfirmedInSessionRef = useRef(false);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  // Load any saved recording for this verse from IndexedDB (never touches microphone)
  useEffect(() => {
    let cancelled = false;
    let createdUrl: string | null = null;

    setErrorMsg(null);
    setAwaitingMicConsent(false);
    setIsPlayingBack(false);
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current = null;
    }

    getRecording(verseKey).then((rec) => {
      if (cancelled) return;
      setStored(rec);
      if (rec) {
        createdUrl = URL.createObjectURL(rec.blob);
        setAudioUrl(createdUrl);
      } else {
        setAudioUrl(null);
      }
    });

    return () => {
      cancelled = true;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [verseKey]);

  // Cleanup recorder and release microphone tracks immediately on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (activeStreamRef.current) {
        activeStreamRef.current.getTracks().forEach((track) => track.stop());
        activeStreamRef.current = null;
      }
      if (audioElRef.current) {
        audioElRef.current.pause();
      }
    };
  }, []);

  const beginMicrophoneRecording = async () => {
    setErrorMsg(null);
    setAwaitingMicConsent(false);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMsg('Voice recording is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micConfirmedInSessionRef.current = true;
      activeStreamRef.current = stream;

      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      startTimeRef.current = Date.now();
      setElapsedSec(0);

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        if (activeStreamRef.current === stream) {
          activeStreamRef.current = null;
        }
        if (timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        const durationSec = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const rec: StoredRecording = {
          key: verseKey,
          blob,
          durationSec,
          createdAt: new Date().toISOString(),
        };
        try {
          await saveRecording(rec);
          setStored(rec);
          if (audioUrl) URL.revokeObjectURL(audioUrl);
          setAudioUrl(URL.createObjectURL(blob));
        } catch {
          setErrorMsg('Could not save recording to offline device storage.');
        }
        setIsRecording(false);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);

      timerRef.current = window.setInterval(() => {
        setElapsedSec(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 250);
    } catch (err) {
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setErrorMsg('No microphone was found on this device.');
      } else {
        setErrorMsg(
          'Microphone access was declined or blocked. Allow microphone permission in your browser (or open the app in a standalone tab) to record your voice.'
        );
      }
    }
  };

  const handleRecordClick = () => {
    setErrorMsg(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMsg('Voice recording is not supported in this browser.');
      return;
    }
    if (micConfirmedInSessionRef.current) {
      void beginMicrophoneRecording();
    } else {
      setAwaitingMicConsent(true);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const togglePlayback = () => {
    if (!audioUrl) return;
    if (isPlayingBack && audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
      setIsPlayingBack(false);
      return;
    }

    const audio = new Audio(audioUrl);
    audioElRef.current = audio;
    audio.onended = () => setIsPlayingBack(false);
    audio.onerror = () => {
      setIsPlayingBack(false);
      setErrorMsg('Could not play back saved recording.');
    };
    setIsPlayingBack(true);
    audio.play().catch(() => {
      setIsPlayingBack(false);
    });
  };

  const handleDelete = async () => {
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current = null;
    }
    setIsPlayingBack(false);
    await deleteRecording(verseKey);
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setStored(null);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-xs font-semibold text-[#1C1917] dark:text-[#F2ECE1]">
          Self-Recording (Saved Offline)
        </h4>
        {isRecording && (
          <span className="font-mono-tabular text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
            Recording {formatTimer(elapsedSec)}
          </span>
        )}
        {!isRecording && stored && (
          <span className="font-mono-tabular text-xs text-[#696054] dark:text-[#A69C8E]">
            Saved · {formatTimer(stored.durationSec)}
          </span>
        )}
      </div>

      {awaitingMicConsent && !isRecording ? (
        <div className="rounded-lg border border-[#9A6B26]/35 bg-[#FAF7F0] p-3 text-xs dark:border-[#E2B365]/35 dark:bg-[#141311]">
          <p className="leading-relaxed text-[#1C1917] dark:text-[#F2ECE1]">
            Microphone access is only requested when you record your reading. Recordings stay private and offline on your device.
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void beginMicrophoneRecording()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#991B1B] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#7F1D1D]"
            >
              <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Allow Microphone &amp; Record</span>
            </button>
            <button
              type="button"
              onClick={() => setAwaitingMicConsent(false)}
              className="rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#696054] transition-colors hover:text-[#1C1917] dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#A69C8E] dark:hover:text-[#F2ECE1]"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          {!isRecording ? (
            <button
              type="button"
              onClick={handleRecordClick}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DCCB] bg-[#FAF7F0] px-3 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EDE1] whitespace-nowrap shrink-0 dark:border-[#332E27] dark:bg-[#141311] dark:text-[#F2ECE1] dark:hover:bg-[#26231F]"
            >
              <Mic className="h-3.5 w-3.5 text-[#991B1B] dark:text-[#FCA5A5]" aria-hidden="true" />
              <span>{stored ? 'Re-record Verse' : 'Record Voice'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#991B1B] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#7F1D1D] whitespace-nowrap shrink-0"
            >
              <Square className="h-3 w-3 fill-current" aria-hidden="true" />
              <span>Stop Recording</span>
            </button>
          )}

          {stored && !isRecording && (
            <>
              <button
                type="button"
                onClick={togglePlayback}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DCCB] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#1E3A8A] transition-colors hover:bg-[#F3EDE1] whitespace-nowrap shrink-0 dark:border-[#332E27] dark:bg-[#1E1C19] dark:text-[#60A5FA] dark:hover:bg-[#26231F]"
              >
                {isPlayingBack ? (
                  <>
                    <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                    <span>Stop Playback</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>Play My Reading</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => void handleDelete()}
                aria-label="Delete saved recording"
                className="inline-flex items-center gap-1 rounded-lg border border-transparent px-2.5 py-2 text-xs text-[#696054] transition-colors hover:border-[#E4DCCB] hover:text-[#991B1B] dark:text-[#A69C8E] dark:hover:border-[#332E27] dark:hover:text-[#FCA5A5]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </>
          )}
        </div>
      )}

      {errorMsg && (
        <p className="text-xs text-[#991B1B] dark:text-[#FCA5A5]">{errorMsg}</p>
      )}
    </div>
  );
};
