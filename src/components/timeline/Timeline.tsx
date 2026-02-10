import { memo, useCallback, useMemo, useRef, useState } from "react";
import { useEditorStore, type Track, type TimelineClip } from "../../store/useEditorStore";
import { IconScissors, IconTrash, IconPlus, IconMusic, IconLayers } from "../icons/Icons";
import { ChevronUp, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

/** 轨道总时长占时间轴百分比的最小值，避免一打开就铺满 */
const MIN_TIMELINE_DURATION_PERCENT = 120;
const RULER_BASE_WIDTH_PX = 900;
/** 标尺间隔线每隔多少百分比画一条 */
const RULER_TICK_INTERVAL_PERCENT = 5;
/** clip 最小宽度（百分比） */
const MIN_CLIP_WIDTH_PERCENT = 3;
/** 片段之间防重叠 & 吸附阈值（百分比） */
const SNAP_THRESHOLD_PERCENT = 1.5;

const TRACK_TYPE_ICON: Record<Track["type"], React.ReactNode> = {
  video: (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" stroke="none" className="text-indigo-400">
      <polygon points="5,3 19,12 5,21" />
    </svg>
  ),
  audio: <IconMusic size={11} className="text-cyan-400" />,
  fx: <IconLayers size={11} className="text-fuchsia-400" />,
};

/** 计算时间轴总时长（由最长轨道决定，且不小于最小安全距离） */
function useTimelineDurationPercent(): number {
  const tracks = useEditorStore((s) => s.tracks);
  return useMemo(() => {
    let maxEnd = 0;
    for (const track of tracks) {
      for (const clip of track.clips) {
        maxEnd = Math.max(maxEnd, clip.startPercent + clip.widthPercent);
      }
    }
    return Math.max(MIN_TIMELINE_DURATION_PERCENT, Math.ceil(maxEnd / 10) * 10 || 100);
  }, [tracks]);
}

/** 底部多轨道时间轴 */
const Timeline = memo(function Timeline() {
  const tracks = useEditorStore((s) => s.tracks);
  const playheadPosition = useEditorStore((s) => s.playheadPosition);
  const setPlayheadPosition = useEditorStore((s) => s.setPlayheadPosition);
  const selectedClipId = useEditorStore((s) => s.selectedClipId);
  const setSelectedClipId = useEditorStore((s) => s.setSelectedClipId);
  const setClipRange = useEditorStore((s) => s.setClipRange);
  const durationPercent = useTimelineDurationPercent();
  const [zoom, setZoom] = useState(1);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const contentWidthPx = (durationPercent / 100) * RULER_BASE_WIDTH_PX * zoom;

  const handlePlayheadMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      const container = (e.currentTarget as HTMLElement).closest("[data-track-content]");
      if (!container) return;
      const rect = container.getBoundingClientRect();

      let frameId: number | null = null;
      let lastX = e.clientX;

      const scheduleUpdate = () => {
        if (frameId != null) return;
        frameId = window.requestAnimationFrame(() => {
          const p = ((lastX - rect.left) / rect.width) * 100;
          setPlayheadPosition(Math.max(0, Math.min(100, p)));
          frameId = null;
        });
      };

      scheduleUpdate();

      const onMove = (e2: MouseEvent) => {
        lastX = e2.clientX;
        scheduleUpdate();
      };
      const onUp = () => {
        setIsScrubbing(false);
        if (frameId != null) {
          window.cancelAnimationFrame(frameId);
          frameId = null;
        }
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
      setIsScrubbing(true);
    },
    [setPlayheadPosition]
  );

  const playheadLeftPercent = playheadPosition;

  const handleRulerMouseDown = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
      const x = e.clientX;
      const p = ((x - rect.left) / rect.width) * 100;
      setPlayheadPosition(Math.max(0, Math.min(100, p)));
    },
    [setPlayheadPosition]
  );

  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      const container = scrollContainerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const mouseXInView = e.clientX - rect.left;
      const contentX = container.scrollLeft + mouseXInView;

      const factor = e.deltaY > 0 ? 0.9 : 1.1;
      const nextZoomUnclamped = zoom * factor;
      const nextZoom = Math.min(5, Math.max(0.2, nextZoomUnclamped));
      if (nextZoom === zoom) return;

      const scale = nextZoom / zoom;
      const nextScrollLeft = contentX * scale - mouseXInView;

      setZoom(nextZoom);
      window.requestAnimationFrame(() => {
        container.scrollLeft = nextScrollLeft;
      });
    },
    [zoom]
  );

  return (
    <div className="flex flex-col border-t border-border bg-surface">
      <TimelineToolbar />

      <div className="flex flex-1 min-h-0">
        <div className="flex w-[130px] min-w-[130px] flex-col border-r border-border-subtle">
          <div className="h-[26px] border-b border-border-subtle" />
          {tracks.map((track, index) => (
            <TrackLabel
              key={track.id}
              track={track}
              index={index}
              totalTracks={tracks.length}
            />
          ))}
        </div>

        <div
          ref={scrollContainerRef}
          className="relative flex-1 overflow-x-auto overflow-y-hidden"
          onWheel={handleWheel}
        >
          {/* 时间标尺：间隔线（仿剪映） */}
          <div className="sticky top-0 z-10 flex h-[26px] items-end border-b border-border-subtle bg-surface/90 backdrop-blur-sm">
            <div
              className="relative h-full flex shrink-0"
              style={{ width: contentWidthPx }}
              onMouseDown={handleRulerMouseDown}
            >
              {Array.from({ length: Math.floor(durationPercent / RULER_TICK_INTERVAL_PERCENT) + 1 }).map((_, i) => {
                const p = i * RULER_TICK_INTERVAL_PERCENT;
                const left = (p / durationPercent) * 100;
                const isMajor = p % 10 === 0;
                return (
                  <div
                    key={p}
                    className="absolute bottom-0 flex flex-col items-center"
                    style={{ left: `${left}%` }}
                  >
                    {isMajor ? (
                      <span className="mb-0.5 font-mono text-2xs text-text-disabled">
                        {formatTimePercent(p)}
                      </span>
                    ) : null}
                    <div
                      className={isMajor ? "h-1.5 w-px bg-border-strong" : "h-1 w-px bg-border-subtle"}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div
            data-track-content
            className="relative shrink-0"
            style={{ width: contentWidthPx, minWidth: contentWidthPx }}
          >
            {tracks.map((track) => (
              <TrackRow
                key={track.id}
                track={track}
                selectedClipId={selectedClipId}
                onSelectClip={setSelectedClipId}
                onSetClipRange={setClipRange}
                onSwapClipRange={useEditorStore.getState().swapClipRange}
              />
            ))}

            {/* 可拖拽播放指针 */}
            <div
              className="absolute top-0 z-20 h-full w-0"
              style={{ left: `${playheadLeftPercent}%` }}
            >
              {isScrubbing ? (
                <div className="pointer-events-none absolute inset-y-0 left-0 w-[2px] -translate-x-[1px] bg-red-500/80 shadow-[0_0_8px_rgba(248,113,113,0.7)]" />
              ) : null}
              <div
                role="slider"
                aria-label="播放位置"
                tabIndex={0}
                data-playhead-handle
                onMouseDown={handlePlayheadMouseDown}
                className="absolute left-0 top-0 flex h-full w-4 -translate-x-2 cursor-col-resize items-stretch"
              >
                <div className="w-2 flex-shrink-0" />
                <div className="relative w-px flex-1 bg-accent shadow-[0_0_6px_rgba(99,102,241,0.5)]">
                  <div
                    className="absolute -left-[5px] -top-1 h-2.5 w-2.5 rounded-sm bg-accent shadow-glow"
                    style={{ clipPath: "polygon(0% 0%, 100% 0%, 50% 100%)" }}
                  />
                </div>
                <div className="w-2 flex-shrink-0" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

function formatTimePercent(p: number): string {
  const totalSec = Math.floor((p / 100) * 204);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** 时间轴工具栏 */
const TimelineToolbar = memo(function TimelineToolbar() {
  const selectedClipId = useEditorStore((s) => s.selectedClipId);
  const removeClip = useEditorStore((s) => s.removeClip);
  const addTrack = useEditorStore((s) => s.addTrack);
  const playheadPosition = useEditorStore((s) => s.playheadPosition);
  const splitClipAt = useEditorStore((s) => s.splitClipAt);

  const handleDeleteClip = useCallback(() => {
    if (!selectedClipId) return;
    if (window.confirm("确定要删除选中的片段吗？此操作不可恢复。")) {
      removeClip(selectedClipId);
    }
  }, [selectedClipId, removeClip]);

  const handleCutAtPlayhead = useCallback(() => {
    if (!selectedClipId) return;
    splitClipAt(selectedClipId, playheadPosition);
  }, [selectedClipId, playheadPosition, splitClipAt]);

  return (
    <div className="flex h-[38px] items-center justify-between border-b border-border-subtle px-4">
      <div className="flex items-center gap-1.5">
        <ToolbarBtn title="切割 Ctrl+B" onClick={handleCutAtPlayhead}>
          <IconScissors size={13} />
        </ToolbarBtn>
        <ToolbarBtn
          title="打关键帧 K"
          // 这里只是示意，后续可以接入真实关键帧逻辑
          onClick={() => {
            // eslint-disable-next-line no-console
            console.log("Add keyframe at", playheadPosition);
          }}
        >
          <span className="text-[11px] font-semibold">KF</span>
        </ToolbarBtn>
        <button
          type="button"
          title="删除选中片段 Del"
          onClick={handleDeleteClip}
          disabled={!selectedClipId}
          className="flex h-7 w-7 items-center justify-center rounded-md text-text-tertiary transition-colors hover:bg-hover hover:text-text-secondary disabled:opacity-40 disabled:hover:bg-transparent"
        >
          <IconTrash size={13} />
        </button>
        <div className="mx-1.5 h-4 w-px bg-border" />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1.5 px-2 text-text-tertiary hover:bg-hover hover:text-text-secondary"
            >
              <IconPlus size={13} />
              添加轨道
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem onClick={() => addTrack("video")}>视频轨道</DropdownMenuItem>
            <DropdownMenuItem onClick={() => addTrack("audio")}>音频轨道</DropdownMenuItem>
            <DropdownMenuItem onClick={() => addTrack("fx")}>特效轨道</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 rounded-md bg-overlay px-3 py-1">
          <span className="text-2xs text-text-disabled">缩放</span>
          <input
            type="range"
            min="10"
            max="200"
            defaultValue="60"
            className="h-1 w-20 cursor-pointer appearance-none rounded-full bg-border-strong accent-accent [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent"
          />
        </div>
        <span className="font-mono text-2xs text-text-disabled">
          FPS: 30
        </span>
      </div>
    </div>
  );
});

/** 轨道标签：M/S + 上移/下移/删除轨道 */
const TrackLabel = memo(function TrackLabel({
  track,
  index,
  totalTracks,
}: {
  track: Track;
  index: number;
  totalTracks: number;
}) {
  const toggleTrackMute = useEditorStore((s) => s.toggleTrackMute);
  const toggleTrackSolo = useEditorStore((s) => s.toggleTrackSolo);
  const moveTrack = useEditorStore((s) => s.moveTrack);
  const removeTrack = useEditorStore((s) => s.removeTrack);

  const handleMute = useCallback(() => toggleTrackMute(track.id), [track.id, toggleTrackMute]);
  const handleSolo = useCallback(() => toggleTrackSolo(track.id), [track.id, toggleTrackSolo]);
  const handleMoveUp = useCallback(() => moveTrack(track.id, "up"), [track.id, moveTrack]);
  const handleMoveDown = useCallback(() => moveTrack(track.id, "down"), [track.id, moveTrack]);
  const handleRemove = useCallback(() => {
    if (window.confirm(`确定要删除轨道「${track.label}」吗？轨道内所有片段将一并删除。`)) {
      removeTrack(track.id);
    }
  }, [track.id, track.label, removeTrack]);

  return (
    <div className="flex h-[52px] items-center gap-1 border-b border-border-subtle px-2">
      <div
        className={`flex h-6 w-6 items-center justify-center rounded-sm ${
          track.type === "audio"
            ? "bg-cyan-950/60 text-cyan-300"
            : track.type === "video"
            ? "bg-indigo-950/60 text-indigo-300"
            : "bg-fuchsia-950/60 text-fuchsia-300"
        }`}
      >
        {TRACK_TYPE_ICON[track.type]}
      </div>
      <span className="min-w-0 flex-1 truncate text-[10.5px] font-medium text-text-secondary">
        {track.label}
      </span>
      <div className="flex items-center gap-0.5">
        <button
          onClick={handleMute}
          className={`flex h-5 w-5 items-center justify-center rounded text-2xs font-bold transition-colors ${
            track.muted ? "bg-danger/20 text-danger" : "text-text-disabled hover:text-text-tertiary"
          }`}
          title="静音"
        >
          M
        </button>
        <button
          onClick={handleSolo}
          className={`flex h-5 w-5 items-center justify-center rounded text-2xs font-bold transition-colors ${
            track.solo ? "bg-warning/20 text-warning" : "text-text-disabled hover:text-text-tertiary"
          }`}
          title="Solo"
        >
          S
        </button>
        <button
          type="button"
          onClick={handleMoveUp}
          disabled={index === 0}
          className="flex h-5 w-5 items-center justify-center rounded text-text-disabled hover:bg-hover hover:text-text-tertiary disabled:opacity-30"
          title="上移轨道"
        >
          <ChevronUp className="h-3 w-3" />
        </button>
        <button
          type="button"
          onClick={handleMoveDown}
          disabled={index >= totalTracks - 1}
          className="flex h-5 w-5 items-center justify-center rounded text-text-disabled hover:bg-hover hover:text-text-tertiary disabled:opacity-30"
          title="下移轨道"
        >
          <ChevronDown className="h-3 w-3" />
        </button>
        <button
          type="button"
          onClick={handleRemove}
          className="flex h-5 w-5 items-center justify-center rounded text-text-disabled hover:bg-danger/20 hover:text-danger"
          title="删除轨道"
        >
          <IconTrash size={10} />
        </button>
      </div>
    </div>
  );
});

/** 轨道行：按 startPercent 绝对定位，支持拖拽移动/缩放；不允许重叠，支持吸附 */
const TrackRow = memo(function TrackRow({
  track,
  selectedClipId,
  onSelectClip,
  onSetClipRange,
  onSwapClipRange,
}: {
  track: Track;
  selectedClipId: string | null;
  onSelectClip: (id: string | null) => void;
  onSetClipRange: (clipId: string, startPercent: number, widthPercent: number) => void;
  onSwapClipRange: (clipId: string, otherClipId: string) => void;
}) {
  const isAudio = track.type === "audio";

  // 按时间从左到右排序，便于计算前后相邻片段的边界
  const sortedClips = useMemo(
    () => [...track.clips].sort((a, b) => a.startPercent - b.startPercent),
    [track.clips]
  );

  return (
    <div className="relative h-[52px] border-b border-border-subtle">
      {sortedClips.map((clip, index) => {
        const prev = index > 0 ? sortedClips[index - 1] : null;
        const next = index < sortedClips.length - 1 ? sortedClips[index + 1] : null;
        const prevEnd = prev ? prev.startPercent + prev.widthPercent : 0;
        const nextStart = next ? next.startPercent : 100;

        return (
          <ClipBlock
            key={clip.id}
            clip={clip}
            isAudio={isAudio}
            isSelected={selectedClipId === clip.id}
            onSelect={onSelectClip}
            onSetClipRange={onSetClipRange}
            prevEnd={prev ? prevEnd : null}
            nextStart={next ? nextStart : null}
            prevId={prev ? prev.id : null}
            nextId={next ? next.id : null}
            onSwapClipRange={onSwapClipRange}
          />
        );
      })}
    </div>
  );
});

/** 单个 clip 块：拖拽主体移动、拖拽左右边缘缩放（仿剪映） */
const ClipBlock = memo(function ClipBlock({
  clip,
  isAudio,
  isSelected,
  onSelect,
  onSetClipRange,
  prevEnd,
  nextStart,
  prevId,
  nextId,
  onSwapClipRange,
}: {
  clip: TimelineClip;
  isAudio: boolean;
  isSelected: boolean;
  onSelect: (id: string | null) => void;
  onSetClipRange: (clipId: string, startPercent: number, widthPercent: number) => void;
  /** 前一个片段的结束位置（百分比）；null 表示当前为最左侧片段，可到 0% */
  prevEnd: number | null;
  /** 后一个片段的开始位置（百分比）；null 表示当前为最右侧片段，可到 100% */
  nextStart: number | null;
  prevId: string | null;
  nextId: string | null;
  onSwapClipRange: (clipId: string, otherClipId: string) => void;
}) {
  const leftPct = clip.startPercent;
  const widthPct = clip.widthPercent;

  const handleBodyMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if ((e.target as HTMLElement).closest("[data-resize-handle]")) return;
      onSelect(clip.id);
      const startX = e.clientX;
      const startStart = clip.startPercent;
      const startWidth = clip.widthPercent;
      const prevCenter =
        prevEnd != null && prevEnd > 0 ? prevEnd - (prevEnd - (prevEnd - startWidth)) / 2 : null;
      const nextCenter = nextStart != null ? nextStart + startWidth / 2 : null;
      let latestStart = startStart;
      const onMove = (e2: MouseEvent) => {
        const dxPx = e2.clientX - startX;
        const container = (e.target as HTMLElement).closest("[data-track-content]");
        const rect = container?.getBoundingClientRect();
        if (!rect?.width) return;
        // 像素位移映射到 0–100 的时间轴百分比
        const dxPercent = (dxPx / rect.width) * 100;

        // 不允许重叠：start 不能小于前一个片段的 end，也不能大于后一个片段的 start - width
        const minStart = prevEnd ?? 0;
        const maxStart = (nextStart ?? 100) - startWidth;

        let newStart = startStart + dxPercent;
        newStart = Math.max(minStart, Math.min(maxStart, newStart));
        latestStart = newStart;

        // 吸附：与前一个片段 end 足够近时吸附
        if (prevEnd != null && Math.abs(newStart - prevEnd) < SNAP_THRESHOLD_PERCENT) {
          newStart = prevEnd;
        }
        // 吸附：与后一个片段 start 足够近时吸附（片段尾部对齐后一个片段起点）
        const tentativeEnd = newStart + startWidth;
        if (nextStart != null && Math.abs(tentativeEnd - nextStart) < SNAP_THRESHOLD_PERCENT) {
          newStart = Math.max(minStart, Math.min(maxStart, nextStart - startWidth));
        }

        onSetClipRange(clip.id, newStart, startWidth);
      };
      const onUp = () => {
        // 松开鼠标时，如果拖动超过前/后片段一半，则交换两者的时间区间
        const center = latestStart + startWidth / 2;
        if (nextCenter != null && nextId && center > nextCenter) {
          onSwapClipRange(clip.id, nextId);
        } else if (prevCenter != null && prevId && center < prevCenter) {
          onSwapClipRange(clip.id, prevId);
        }
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    [clip.id, clip.startPercent, clip.widthPercent, onSelect, onSetClipRange, prevEnd, nextStart]
  );

  const handleResizeLeft = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      const startX = e.clientX;
      const startStart = clip.startPercent;
      const startWidth = clip.widthPercent;
      const onMove = (e2: MouseEvent) => {
        const dxPx = e2.clientX - startX;
        const container = (e.target as HTMLElement).closest("[data-track-content]");
        const rect = container?.getBoundingClientRect();
        if (!rect?.width) return;
        const dxPercent = (dxPx / rect.width) * 100;

        const minStart = prevEnd ?? 0;
        const maxStart = startStart + startWidth - MIN_CLIP_WIDTH_PERCENT;

        let newStart = startStart + dxPercent;
        newStart = Math.max(minStart, Math.min(maxStart, newStart));

        // 吸附到前一个片段的末尾
        if (prevEnd != null && Math.abs(newStart - prevEnd) < SNAP_THRESHOLD_PERCENT) {
          newStart = Math.max(minStart, Math.min(maxStart, prevEnd));
        }

        const newWidth = startStart + startWidth - newStart;
        onSetClipRange(clip.id, newStart, newWidth);
      };
      const onUp = () => {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    [clip.id, clip.startPercent, clip.widthPercent, onSetClipRange, prevEnd]
  );

  const handleResizeRight = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      const startX = e.clientX;
      const startStart = clip.startPercent;
      const startWidth = clip.widthPercent;
      const onMove = (e2: MouseEvent) => {
        const dxPx = e2.clientX - startX;
        const container = (e.target as HTMLElement).closest("[data-track-content]");
        const rect = container?.getBoundingClientRect();
        if (!rect?.width) return;
        const dxPercent = (dxPx / rect.width) * 100;

        const minEnd = startStart + MIN_CLIP_WIDTH_PERCENT;
        const maxEnd = nextStart ?? 100;

        let newEnd = startStart + startWidth + dxPercent;
        newEnd = Math.max(minEnd, Math.min(maxEnd, newEnd));

        // 吸附到后一个片段的起点
        if (nextStart != null && Math.abs(newEnd - nextStart) < SNAP_THRESHOLD_PERCENT) {
          newEnd = Math.max(minEnd, Math.min(maxEnd, nextStart));
        }

        const newWidth = newEnd - startStart;
        onSetClipRange(clip.id, startStart, newWidth);
      };
      const onUp = () => {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    [clip.id, clip.startPercent, clip.widthPercent, onSetClipRange, nextStart]
  );

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onMouseDown={handleBodyMouseDown}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") onSelect(clip.id);
        }}
        className={`group absolute top-[7px] flex h-[38px] items-center bg-gradient-to-r ${clip.color} border transition-colors ${
          isSelected
            ? "border-accent shadow-[0_0_0_1px_rgba(99,102,241,0.4),0_0_12px_rgba(99,102,241,0.2)]"
            : "border-transparent hover:border-border-strong"
        }`}
        style={{
          left: `${leftPct}%`,
          width: `${widthPct}%`,
          minWidth: 24,
        }}
      >
        <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 truncate text-2xs font-medium text-white/80">
          {clip.name}
        </span>
        {isAudio ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-1 top-[18px] flex items-end gap-px px-2 opacity-40">
            {Array.from({ length: 30 }).map((_, i) => {
              const h = Math.sin(i * 0.8) * 50 + 20 + (i % 5) * 6;
              return (
                <div
                  key={i}
                  className="flex-1 rounded-t-sm bg-white/40"
                  style={{ height: `${Math.min(h, 100)}%` }}
                />
              );
            })}
          </div>
        ) : null}
        {/* 左边缘拖拽缩放 */}
        <div
          data-resize-handle
          className="absolute left-0 top-0 z-10 h-full w-2 cursor-col-resize bg-transparent transition-colors hover:bg-white/20"
          onMouseDown={handleResizeLeft}
        />
        {/* 右边缘拖拽缩放 */}
        <div
          data-resize-handle
          className="absolute right-0 top-0 z-10 h-full w-2 cursor-col-resize bg-transparent transition-colors hover:bg-white/20"
          onMouseDown={handleResizeRight}
        />
      </div>
    </>
  );
});

function ToolbarBtn({
  children,
  title,
  onClick,
}: {
  children: React.ReactNode;
  title: string;
  onClick?: () => void;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      className="flex h-7 w-7 items-center justify-center rounded-md text-text-tertiary transition-colors hover:bg-hover hover:text-text-secondary"
    >
      {children}
    </button>
  );
}

export default Timeline;
