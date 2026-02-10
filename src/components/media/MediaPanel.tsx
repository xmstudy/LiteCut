import { memo, useState } from "react";
import { useEditorStore } from "../../store/useEditorStore";
import { IconSearch, IconPlus, IconFolder, IconMusic, IconClock } from "../icons/Icons";

type MediaFilter = "all" | "video" | "audio" | "ae";

const FILTERS: { key: MediaFilter; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "video", label: "视频" },
  { key: "audio", label: "音频" },
  { key: "ae", label: "AE" },
];

/** 左侧素材库面板 */
const MediaPanel = memo(function MediaPanel() {
  const mediaItems = useEditorStore((s) => s.mediaItems);
  const [filter, setFilter] = useState<MediaFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = (filter === "all" ? mediaItems : mediaItems.filter((m) => m.type === filter)).filter(
    (m) => !searchQuery.trim() || m.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  return (
    <div className="flex h-full w-[280px] min-w-[240px] flex-col border-r border-border bg-surface">
      {/* 标题 + 导入按钮 */}
      <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-text-primary">
          <IconFolder size={14} className="text-accent" />
          素材库
        </div>
        <button className="flex h-7 w-7 items-center justify-center rounded-md text-text-tertiary transition-colors hover:bg-accent/10 hover:text-accent">
          <IconPlus size={14} />
        </button>
      </div>

      {/* 搜索框 */}
      <div className="relative mx-4 mt-3">
        <IconSearch
          size={12}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary"
        />
        <input
          type="text"
          placeholder="搜索素材..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="h-8 w-full rounded-md border border-border-subtle bg-elevated pl-8 pr-3 text-xs text-text-primary placeholder:text-text-disabled outline-none focus:border-accent/40 focus:ring-1 focus:ring-accent/20 transition-colors"
        />
      </div>

      {/* 筛选标签 */}
      <div className="flex gap-1.5 px-4 pt-3 pb-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`rounded-full px-3 py-1 text-[10.5px] font-medium transition-all ${
              filter === f.key
                ? "bg-accent text-white shadow-[0_1px_8px_rgba(99,102,241,0.25)]"
                : "bg-elevated text-text-tertiary hover:text-text-secondary hover:bg-hover"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* 素材列表 */}
      <div className="flex-1 overflow-y-auto px-3 py-1">
        {filtered.map((item) => (
          <MediaCard
            key={item.id}
            name={item.name}
            type={item.type}
            duration={item.duration}
            size={item.size}
            extra={item.resolution ?? item.sampleRate ?? ""}
          />
        ))}
      </div>

      {/* 底部信息 */}
      <div className="border-t border-border-subtle px-4 py-2.5 text-2xs text-text-disabled">
        {filtered.length} 个素材 ·{" "}
        {filtered.reduce(
          (acc, m) => acc + parseFloat(m.size),
          0
        ).toFixed(0)}
        MB
      </div>
    </div>
  );
});

/** 单个素材卡片 */
const MediaCard = memo(function MediaCard({
  name,
  type,
  duration,
  size,
  extra,
}: {
  name: string;
  type: string;
  duration: string;
  size: string;
  extra: string;
}) {
  const isVideo = type === "video";
  const isAudio = type === "audio";

  return (
    <div className="group flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 transition-all hover:bg-hover">
      {/* 缩略图 */}
      <div
        className={`flex h-[42px] w-[56px] shrink-0 items-center justify-center rounded-md ${
          isVideo
            ? "bg-gradient-to-br from-indigo-900/60 to-indigo-700/30"
            : isAudio
              ? "bg-gradient-to-br from-emerald-900/60 to-emerald-700/30"
              : "bg-gradient-to-br from-purple-900/60 to-purple-700/30"
        }`}
      >
        {isAudio ? (
          <IconMusic size={16} className="text-emerald-400" />
        ) : (
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="currentColor"
            stroke="none"
            className={isVideo ? "text-indigo-400" : "text-purple-400"}
          >
            <polygon points="5,3 19,12 5,21" />
          </svg>
        )}
      </div>

      {/* 信息 */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-text-primary group-hover:text-white">
          {name}
        </p>
        <div className="mt-0.5 flex items-center gap-2 text-2xs text-text-disabled">
          <span className="flex items-center gap-1">
            <IconClock size={9} />
            {duration}
          </span>
          <span>{extra}</span>
          <span>{size}</span>
        </div>
      </div>
    </div>
  );
});

export default MediaPanel;
