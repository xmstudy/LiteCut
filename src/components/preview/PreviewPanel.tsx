import { memo, useCallback, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useEditorStore } from "../../store/useEditorStore";
import {
  IconPlay,
  IconPause,
  IconSkipBack,
  IconSkipForward,
  IconVolume,
  IconMaximize,
} from "../icons/Icons";

/** 中间预览面板 */
const PreviewPanel = memo(function PreviewPanel() {
  const isPlaying = useEditorStore((s) => s.isPlaying);
  const currentTime = useEditorStore((s) => s.currentTime);
  const totalTime = useEditorStore((s) => s.totalTime);
  const systemVolume = useEditorStore((s) => s.systemVolume);
  const setIsPlaying = useEditorStore((s) => s.setIsPlaying);
  const setSystemVolume = useEditorStore((s) => s.setSystemVolume);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying(!isPlaying);
  }, [isPlaying, setIsPlaying]);

  // 启动时从 Rust 同步系统音量到 store
  useEffect(() => {
    invoke<number>("get_system_volume")
      .then((v) => setSystemVolume(v))
      .catch(() => {});
  }, [setSystemVolume]);

  const handleVolumeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const v = parseFloat(e.target.value);
      setSystemVolume(v);
      invoke("set_system_volume", { value: v }).catch(() => {});
    },
    [setSystemVolume]
  );

  return (
    <div className="flex flex-1 flex-col bg-base">
      {/* 预览区 */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden">
        {/* 背景网格 */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        {/* 预览画面 */}
        <div className="relative aspect-video w-[75%] max-w-[640px] overflow-hidden rounded-lg border border-border-subtle bg-elevated shadow-deep">
          {/* 模拟画面 */}
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-surface to-purple-900/30" />
          <div className="absolute bottom-3 left-4 right-4 top-auto">
            <div className="h-1.5 w-[50%] rounded-full bg-white/10" />
            <div className="mt-1.5 h-1 w-[30%] rounded-full bg-white/5" />
          </div>

          {/* 安全框标记 */}
          <div className="absolute inset-[10%] rounded border border-dashed border-white/[.05]" />

          {/* 时间码 */}
          <div className="absolute right-3 top-3 flex items-center gap-2 rounded bg-black/60 px-2.5 py-1 font-mono text-2xs text-text-secondary backdrop-blur-sm">
            <span>{currentTime}</span>
            <span className="text-text-disabled">/</span>
            <span className="text-text-disabled">{totalTime}</span>
          </div>

          {/* 分辨率标签 */}
          <div className="absolute left-3 top-3 rounded bg-accent/20 px-2 py-0.5 text-2xs font-semibold text-accent-light backdrop-blur-sm">
            1080p
          </div>
        </div>
      </div>

      {/* 播放控制条 */}
      <div className="flex h-14 items-center justify-center gap-4 border-t border-border-subtle bg-surface px-6">
        {/* 左侧时间 */}
        <span className="w-24 font-mono text-xs text-text-tertiary">
          {currentTime} / {totalTime}
        </span>

        {/* 播放按钮组 */}
        <div className="flex items-center gap-1">
          <ControlBtn title="上一帧 ←">
            <IconSkipBack size={14} />
          </ControlBtn>
          <button
            onClick={handleTogglePlay}
            title={isPlaying ? "暂停 Space" : "播放 Space"}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-white shadow-[0_2px_16px_rgba(99,102,241,0.35)] transition-all hover:bg-accent-light hover:shadow-glow-lg"
          >
            {isPlaying ? <IconPause size={16} /> : <IconPlay size={16} />}
          </button>
          <ControlBtn title="下一帧 →">
            <IconSkipForward size={14} />
          </ControlBtn>
        </div>

        {/* 右侧：音量（系统音量，与 Rust 同步）+ 全屏按钮（hover 圆形） */}
        <div className="flex w-28 items-center justify-end gap-3">
          <div className="flex items-center gap-1.5 text-text-tertiary">
            <IconVolume size={13} />
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={systemVolume}
              onChange={handleVolumeChange}
              className="h-1 w-14 cursor-pointer appearance-none rounded-full bg-overlay accent-accent [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent"
            />
          </div>
          <button
            type="button"
            title="全屏"
            className="flex h-8 w-8 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-hover hover:text-text-primary"
          >
            <IconMaximize size={13} />
          </button>
        </div>
      </div>
    </div>
  );
});

function ControlBtn({
  children,
  title,
}: {
  children: React.ReactNode;
  title: string;
}) {
  return (
    <button
      title={title}
      className="flex h-8 w-8 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-hover hover:text-text-primary"
    >
      {children}
    </button>
  );
}

export default PreviewPanel;
