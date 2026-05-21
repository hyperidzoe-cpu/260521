import React, { useRef, useState, useEffect } from "react";
import { Play, Pause, RotateCcw, Loader2, Volume2, Gauge } from "lucide-react";

interface AudioPlayerProps {
  text: string;
  lang: string;
  themeColor?: "blue" | "red" | "emerald" | "teal";
}

export default function AudioPlayer({ text, lang, themeColor = "teal" }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [states, setStates] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);

  // Dynamic Tailwind styling according to color theme
  const getThemeClasses = () => {
    switch (themeColor) {
      case "blue":
        return {
          btnBg: "bg-blue-600 hover:bg-blue-700",
          accent: "accent-blue-600",
          gauge: "text-blue-600",
        };
      case "red":
        return {
          btnBg: "bg-red-600 hover:bg-red-700",
          accent: "accent-red-600",
          gauge: "text-red-600",
        };
      case "emerald":
        return {
          btnBg: "bg-emerald-600 hover:bg-emerald-700",
          accent: "accent-emerald-600",
          gauge: "text-emerald-600",
        };
      default:
        return {
          btnBg: "bg-teal-600 hover:bg-teal-700",
          accent: "accent-teal-600",
          gauge: "text-teal-600",
        };
    }
  };

  const colors = getThemeClasses();

  const audioUrl = `/api/tts?lang=${encodeURIComponent(lang)}&text=${encodeURIComponent(text)}`;

  // Update audio source when text or lang changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      setStates("idle");
      audioRef.current.load();
    }
  }, [text, lang]);

  const handlePlayPause = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      if (states === "idle") {
        setStates("loading");
      }
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch((err) => {
          console.error("Audio playback error:", err);
          setStates("error");
        });
    }
  };

  const handleRestart = () => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = 0;
    audioRef.current.play().then(() => {
      setIsPlaying(true);
    });
  };

  const handleTimeUpdate = () => {
    if (!audioRef.current) return;
    setCurrentTime(audioRef.current.currentTime);
  };

  const handleLoadedMetadata = () => {
    if (!audioRef.current) return;
    setDuration(audioRef.current.duration || 0);
    setStates("ready");
  };

  const handleSeeking = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!audioRef.current) return;
    const value = parseFloat(e.target.value);
    audioRef.current.currentTime = value;
    setCurrentTime(value);
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const toggleSpeed = () => {
    if (!audioRef.current) return;
    let nextSpeed = 1.0;
    if (playbackSpeed === 1.0) nextSpeed = 0.8;
    else if (playbackSpeed === 0.8) nextSpeed = 1.2;
    else if (playbackSpeed === 1.2) nextSpeed = 1.5;
    else nextSpeed = 1.0;

    audioRef.current.playbackRate = nextSpeed;
    setPlaybackSpeed(nextSpeed);
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  return (
    <div className="w-full bg-slate-550/10 border border-slate-200 dark:border-slate-800 rounded-xl p-3 flex flex-col gap-2 mt-2 select-none">
      {/* Hidden Audio Tag */}
      <audio
        ref={audioRef}
        src={audioUrl}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        className="hidden"
        preload="none"
      />

      <div className="flex items-center justify-between gap-3">
        {/* Play/Pause Button */}
        <button
          onClick={handlePlayPause}
          disabled={states === "error"}
          className={`w-10 h-10 flex items-center justify-center rounded-full active:scale-95 transition-all text-white shadow-sm ${colors.btnBg}`}
          title={isPlaying ? "일시정지" : "듣기"}
        >
          {states === "loading" ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : isPlaying ? (
            <Pause className="w-5 h-5 fill-current" />
          ) : (
            <Play className="w-5 h-5 fill-current ml-0.5" />
          )}
        </button>

        {/* Audio Controls & Progress */}
        <div className="flex-1 flex flex-col gap-1">
          <div className="flex items-center justify-between text-xs font-mono text-slate-500">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
          <input
            type="range"
            min="0"
            max={duration || 100}
            step="0.05"
            value={currentTime}
            onChange={handleSeeking}
            className={`w-full h-1 bg-slate-200 dark:bg-slate-705 rounded-lg appearance-none cursor-pointer focus:outline-none ${colors.accent}`}
          />
        </div>

        {/* Speed / Repeat Buttons */}
        <div className="flex items-center gap-1.5">
          {/* Speed (playbackRate) Controller */}
          <button
            onClick={toggleSpeed}
            className="px-2 py-1 text-xs font-mono border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-lg flex items-center gap-1 transition-all text-slate-600 active:scale-95"
            title="재생 속도 조절"
          >
            <Gauge className={`w-3.5 h-3.5 ${colors.gauge}`} />
            <span>{playbackSpeed.toFixed(1)}x</span>
          </button>

          {/* Replay Button */}
          <button
            onClick={handleRestart}
            className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-all active:scale-95"
            title="다시 듣기"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {states === "error" && (
        <p className="text-xxs text-red-500 font-medium mt-0.5">
          ⚠️ 음성 파일을 받아오는 데 실패했습니다. 다시 재생하거나 텍스트를 입력해 주세요.
        </p>
      )}
    </div>
  );
}
