import { memo, useCallback } from "react";
import { useEditorStore, type Plugin } from "../../store/useEditorStore";
import { IconCheck, IconDownload, IconSettings, IconWaveform, IconLayers } from "../icons/Icons";

type RightTab = "plugins" | "properties" | "mixer";

const TABS: { key: RightTab; label: string }[] = [
  { key: "plugins", label: "插件" },
  { key: "properties", label: "属性" },
  { key: "mixer", label: "混音" },
];

const CATEGORY_COLORS: Record<Plugin["category"], string> = {
  ae: "text-purple-400 bg-purple-400/10",
  ai: "text-accent-light bg-accent/10",
  color: "text-amber-400 bg-amber-400/10",
  transition: "text-pink bg-pink/10",
  audio: "text-accent3 bg-accent3/10",
};

const CATEGORY_LABELS: Record<Plugin["category"], string> = {
  ae: "AE",
  ai: "AI",
  color: "调色",
  transition: "转场",
  audio: "音频",
};

/** 右侧插件/属性/混音面板 */
const PluginPanel = memo(function PluginPanel() {
  const rightTab = useEditorStore((s) => s.rightTab);
  const setRightTab = useEditorStore((s) => s.setRightTab);

  return (
    <div className="flex h-full w-[280px] min-w-[240px] flex-col border-l border-border bg-surface">
      {/* Tab 切换 */}
      <div className="flex border-b border-border-subtle">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setRightTab(tab.key)}
            className={`flex-1 py-3 text-center text-xs font-medium transition-colors ${
              rightTab === tab.key
                ? "border-b-2 border-accent text-accent-light"
                : "text-text-tertiary hover:text-text-secondary"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 面板内容 */}
      <div className="flex-1 overflow-y-auto">
        {rightTab === "plugins" ? (
          <PluginsContent />
        ) : rightTab === "mixer" ? (
          <MixerContent />
        ) : (
          <PropertiesContent />
        )}
      </div>
    </div>
  );
});

/** 插件市场 Tab */
const PluginsContent = memo(function PluginsContent() {
  const plugins = useEditorStore((s) => s.plugins);
  const togglePluginInstall = useEditorStore((s) => s.togglePluginInstall);

  return (
    <div className="space-y-2 p-4">
      <p className="mb-3 text-2xs text-text-disabled">
        像搭积木一样安装插件，扩展编辑能力
      </p>
      {plugins.map((plugin) => (
        <PluginCard
          key={plugin.id}
          plugin={plugin}
          onToggle={togglePluginInstall}
        />
      ))}
    </div>
  );
});

/** 单个插件卡片 */
const PluginCard = memo(function PluginCard({
  plugin,
  onToggle,
}: {
  plugin: Plugin;
  onToggle: (id: string) => void;
}) {
  const handleClick = useCallback(() => {
    onToggle(plugin.id);
  }, [plugin.id, onToggle]);

  const colorClass = CATEGORY_COLORS[plugin.category];

  return (
    <div className="group rounded-lg border border-border-subtle bg-elevated p-3.5 transition-all hover:border-border-strong hover:bg-hover">
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-[13px] font-semibold text-text-primary">
              {plugin.name}
            </span>
            <span
              className={`rounded px-1.5 py-[1px] text-2xs font-bold ${colorClass}`}
            >
              {CATEGORY_LABELS[plugin.category]}
            </span>
          </div>
          <p className="mt-0.5 text-2xs text-text-disabled">{plugin.vendor}</p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-text-tertiary">
            {plugin.description}
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-end">
        {plugin.installed ? (
          <button
            onClick={handleClick}
            className="flex items-center gap-1 rounded-md bg-success/10 px-3 py-1 text-2xs font-semibold text-success transition-colors hover:bg-danger/10 hover:text-danger"
          >
            <IconCheck size={11} />
            已安装
          </button>
        ) : (
          <button
            onClick={handleClick}
            className="flex items-center gap-1 rounded-md bg-accent px-3 py-1.5 text-2xs font-semibold text-white shadow-sm transition-all hover:bg-accent-light"
          >
            <IconDownload size={11} />
            安装
          </button>
        )}
      </div>
    </div>
  );
});

/** 混音器 Tab */
const MixerContent = memo(function MixerContent() {
  const tracks = useEditorStore((s) => s.tracks);
  const audioTracks = tracks.filter((t) => t.type === "audio");

  return (
    <div className="p-4">
      <div className="mb-3 flex items-center gap-2 text-[13px] font-semibold text-text-primary">
        <IconWaveform size={14} className="text-accent3" />
        多轨混音器
      </div>

      <div className="space-y-3">
        {audioTracks.map((track) => (
          <MixerTrackRow key={track.id} label={track.label} muted={track.muted} />
        ))}
        <MixerTrackRow label="Master" isMaster muted={false} />
      </div>
    </div>
  );
});

const MixerTrackRow = memo(function MixerTrackRow({
  label,
  muted,
  isMaster = false,
}: {
  label: string;
  muted: boolean;
  isMaster?: boolean;
}) {
  const level = isMaster ? 85 : Math.floor(Math.random() * 40 + 45);

  return (
    <div className="rounded-lg border border-border-subtle bg-elevated p-3">
      <div className="flex items-center justify-between">
        <span
          className={`text-xs font-medium ${isMaster ? "text-accent2" : "text-text-secondary"}`}
        >
          {label}
        </span>
        <div className="flex items-center gap-2">
          <button
            className={`rounded px-2 py-0.5 text-2xs font-bold transition-colors ${
              muted ? "bg-danger/15 text-danger" : "bg-overlay text-text-tertiary hover:text-text-secondary"
            }`}
          >
            M
          </button>
          <button className="rounded bg-overlay px-2 py-0.5 text-2xs font-bold text-text-tertiary hover:text-warning">
            S
          </button>
        </div>
      </div>

      {/* VU 表 */}
      <div className="mt-2 flex items-center gap-2">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-overlay">
          <div
            className={`h-full rounded-full transition-all ${
              isMaster
                ? "bg-gradient-to-r from-accent2 to-amber-400"
                : "bg-gradient-to-r from-accent3 to-teal-400"
            }`}
            style={{ width: `${level}%` }}
          />
        </div>
        <span className="font-mono text-2xs text-text-disabled">
          -{(100 - level) / 5}dB
        </span>
      </div>
    </div>
  );
});

/** 属性 Tab */
const PropertiesContent = memo(function PropertiesContent() {
  return (
    <div className="p-4">
      <div className="mb-3 flex items-center gap-2 text-[13px] font-semibold text-text-primary">
        <IconSettings size={14} className="text-accent" />
        属性面板
      </div>

      <div className="space-y-3">
        <PropertySection title="变换">
          <PropertyRow label="位置 X" value="0" />
          <PropertyRow label="位置 Y" value="0" />
          <PropertyRow label="缩放" value="100%" />
          <PropertyRow label="旋转" value="0°" />
        </PropertySection>

        <PropertySection title="透明度 & 混合">
          <PropertyRow label="不透明度" value="100%" />
          <PropertyRow label="混合模式" value="正常" />
        </PropertySection>

        <PropertySection title="音频">
          <PropertyRow label="音量" value="0 dB" />
          <PropertyRow label="淡入" value="0.3s" />
          <PropertyRow label="淡出" value="0.5s" />
        </PropertySection>
      </div>

      <div className="mt-4 rounded-lg border border-border-subtle bg-elevated p-3">
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-text-primary">
          <IconLayers size={12} className="text-purple" />
          已应用效果
        </div>
        <div className="space-y-1.5">
          <EffectTag name="AI 防抖" color="text-accent-light bg-accent/10" />
          <EffectTag name="LUT: 电影暖色" color="text-amber-400 bg-amber-400/10" />
        </div>
      </div>
    </div>
  );
});

function PropertySection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border-subtle bg-elevated p-3">
      <p className="mb-2 text-2xs font-bold uppercase tracking-wider text-text-disabled">
        {title}
      </p>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}

function PropertyRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[11px] text-text-tertiary">{label}</span>
      <input
        type="text"
        defaultValue={value}
        className="h-6 w-20 rounded border border-border-subtle bg-overlay px-2 text-right font-mono text-[11px] text-text-secondary outline-none focus:border-accent/40 transition-colors"
      />
    </div>
  );
}

function EffectTag({ name, color }: { name: string; color: string }) {
  return (
    <div
      className={`flex items-center justify-between rounded px-2 py-1 ${color}`}
    >
      <span className="text-2xs font-medium">{name}</span>
      <button className="text-2xs opacity-50 hover:opacity-100">✕</button>
    </div>
  );
}

export default PluginPanel;
