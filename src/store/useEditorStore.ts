import { create } from "zustand";

// ============ Types ============

export interface MediaItem {
  id: string;
  name: string;
  type: "video" | "audio" | "ae";
  duration: string;
  resolution?: string;
  sampleRate?: string;
  size: string;
}

export interface TimelineClip {
  id: string;
  name: string;
  trackId: string;
  /** 片段起始位置（时间轴百分比 0–100） */
  startPercent: number;
  /** 片段宽度（时间轴百分比） */
  widthPercent: number;
  color: string;
}

export interface Track {
  id: string;
  type: "video" | "audio" | "fx";
  label: string;
  muted: boolean;
  solo: boolean;
  locked: boolean;
  clips: TimelineClip[];
}

export interface Plugin {
  id: string;
  name: string;
  vendor: string;
  description: string;
  category: "ae" | "ai" | "color" | "transition" | "audio";
  installed: boolean;
  icon: string;
}

type RightTab = "plugins" | "properties" | "mixer";

// ============ Store ============

interface EditorState {
  // Media
  mediaItems: MediaItem[];

  // Timeline
  tracks: Track[];
  playheadPosition: number;
  selectedClipId: string | null;
  isPlaying: boolean;
  currentTime: string;
  totalTime: string;

  // UI
  rightTab: RightTab;
  selectedTrackId: string | null;
  /** 用户保存/定义的项目名称，未定义时不展示 */
  projectName: string | null;

  // Plugins
  plugins: Plugin[];

  // 系统音量 (0–1)，与 Rust 同步
  systemVolume: number;

  // Actions
  setRightTab: (tab: RightTab) => void;
  setProjectName: (name: string | null) => void;
  setSelectedClipId: (id: string | null) => void;
  setIsPlaying: (playing: boolean) => void;
  setSystemVolume: (v: number) => void;
  toggleTrackMute: (trackId: string) => void;
  toggleTrackSolo: (trackId: string) => void;
  togglePluginInstall: (pluginId: string) => void;
  addTrack: (type: Track["type"]) => void;
  removeTrack: (trackId: string) => void;
  moveTrack: (trackId: string, direction: "up" | "down") => void;
  setPlayheadPosition: (percent: number) => void;
  resizeClip: (clipId: string, deltaPercent: number) => void;
  moveClip: (clipId: string, direction: "left" | "right") => void;
  /** 拖拽移动/缩放：直接设置片段的 start 与 width（百分比） */
  setClipRange: (clipId: string, startPercent: number, widthPercent: number) => void;
  /** 与相邻片段交换时间区间（用于拖拽超过一半时的“换位”） */
  swapClipRange: (clipId: string, otherClipId: string) => void;
  /** 在指定时间点将片段一分为二（用于“切割”） */
  splitClipAt: (clipId: string, percent: number) => void;
  removeClip: (clipId: string) => void;
}

// ============ Mock Data ============

const MOCK_MEDIA: MediaItem[] = [
  {
    id: "m1",
    name: "旅行vlog_final.mp4",
    type: "video",
    duration: "3:24",
    resolution: "1080p",
    size: "42MB",
  },
  {
    id: "m2",
    name: "产品演示_v2.mp4",
    type: "video",
    duration: "1:56",
    resolution: "4K",
    size: "128MB",
  },
  {
    id: "m3",
    name: "背景音乐_chill.mp3",
    type: "audio",
    duration: "4:12",
    sampleRate: "44.1kHz",
    size: "8MB",
  },
  {
    id: "m4",
    name: "画外音_旁白.wav",
    type: "audio",
    duration: "2:30",
    sampleRate: "48kHz",
    size: "24MB",
  },
];

const MOCK_TRACKS: Track[] = [
  {
    id: "v",
    type: "video",
    label: "视频",
    muted: false,
    solo: false,
    locked: false,
    clips: [
      { id: "vc1", name: "vlog_A", trackId: "v", startPercent: 0, widthPercent: 28, color: "from-indigo-900 to-indigo-800" },
      { id: "vc2", name: "产品演示", trackId: "v", startPercent: 29, widthPercent: 18, color: "from-rose-900 to-rose-800" },
      { id: "vc3", name: "vlog_B", trackId: "v", startPercent: 49, widthPercent: 30, color: "from-emerald-900 to-emerald-800" },
      { id: "vc4", name: "结尾", trackId: "v", startPercent: 81, widthPercent: 16, color: "from-amber-900 to-amber-800" },
    ],
  },
  {
    id: "a1",
    type: "audio",
    label: "音频 1",
    muted: false,
    solo: false,
    locked: false,
    clips: [
      { id: "ac1", name: "背景音乐", trackId: "a1", startPercent: 0, widthPercent: 46, color: "from-sky-900 to-sky-800" },
      { id: "ac2", name: "BGM 续", trackId: "a1", startPercent: 48, widthPercent: 48, color: "from-cyan-900 to-cyan-800" },
    ],
  },
  {
    id: "a2",
    type: "audio",
    label: "音频 2",
    muted: false,
    solo: false,
    locked: false,
    clips: [
      { id: "ac3", name: "画外音_旁白", trackId: "a2", startPercent: 0, widthPercent: 55, color: "from-emerald-950 to-emerald-900" },
      { id: "ac4", name: "音效", trackId: "a2", startPercent: 57, widthPercent: 28, color: "from-teal-900 to-teal-800" },
    ],
  },
  {
    id: "fx",
    type: "fx",
    label: "特效",
    muted: false,
    solo: false,
    locked: false,
    clips: [
      { id: "fx1", name: "AE 粒子", trackId: "fx", startPercent: 10, widthPercent: 18, color: "from-fuchsia-950 to-fuchsia-900" },
      { id: "fx2", name: "AE 文字动画", trackId: "fx", startPercent: 35, widthPercent: 25, color: "from-violet-950 to-violet-900" },
    ],
  },
];

const MOCK_PLUGINS: Plugin[] = [
  {
    id: "p1",
    name: "AE 特效桥接",
    vendor: "Adobe After Effects",
    description: "导入 .aep 工程文件和 AE 预设，应用动态图形、粒子效果和文字动画",
    category: "ae",
    installed: true,
    icon: "ae",
  },
  {
    id: "p2",
    name: "AI 智能防抖",
    vendor: "LiteCut AI",
    description: "深度学习驱动的画面稳定，消除手持抖动",
    category: "ai",
    installed: true,
    icon: "stabilize",
  },
  {
    id: "p3",
    name: "多轨混音器",
    vendor: "LiteCut Core",
    description: "多音轨混合、音量包络、淡入淡出、EQ 均衡",
    category: "audio",
    installed: true,
    icon: "audio",
  },
  {
    id: "p4",
    name: "AI 字幕生成",
    vendor: "LiteCut AI",
    description: "语音识别自动生成字幕，支持 30+ 语言",
    category: "ai",
    installed: false,
    icon: "subtitle",
  },
  {
    id: "p5",
    name: "电影级 LUT 调色",
    vendor: "Color Lab",
    description: "200+ 专业 LUT 预设，一键电影质感",
    category: "color",
    installed: false,
    icon: "lut",
  },
  {
    id: "p6",
    name: "高级转场包",
    vendor: "Motion FX",
    description: "80+ 流畅转场动画，毛玻璃、果冻、闪白",
    category: "transition",
    installed: false,
    icon: "transition",
  },
];

// ============ Create Store ============

export const useEditorStore = create<EditorState>((set) => ({
  mediaItems: MOCK_MEDIA,
  tracks: MOCK_TRACKS,
  playheadPosition: 35,
  selectedClipId: "vc2",
  isPlaying: false,
  currentTime: "01:12",
  totalTime: "03:24",
  rightTab: "plugins",
  selectedTrackId: null,
  projectName: null,

  plugins: MOCK_PLUGINS,
  systemVolume: 0.7,

  setRightTab: (tab) => set({ rightTab: tab }),

  setProjectName: (name) => set({ projectName: name ? name.trim() || null : null }),

  setSelectedClipId: (id) => set({ selectedClipId: id }),

  setPlayheadPosition: (percent) =>
    set({ playheadPosition: Math.max(0, percent) }),

  setIsPlaying: (playing) => set({ isPlaying: playing }),

  setSystemVolume: (v) => set({ systemVolume: Math.max(0, Math.min(1, v)) }),

  toggleTrackMute: (trackId) =>
    set((state) => ({
      tracks: state.tracks.map((t) =>
        t.id === trackId ? { ...t, muted: !t.muted } : t
      ),
    })),

  toggleTrackSolo: (trackId) =>
    set((state) => ({
      tracks: state.tracks.map((t) =>
        t.id === trackId ? { ...t, solo: !t.solo } : t
      ),
    })),

  togglePluginInstall: (pluginId) =>
    set((state) => ({
      plugins: state.plugins.map((p) =>
        p.id === pluginId ? { ...p, installed: !p.installed } : p
      ),
    })),

  addTrack: (type) =>
    set((state) => {
      const count = state.tracks.filter((t) => t.type === type).length + 1;
      const id = type === "video" ? `v${count}` : type === "audio" ? `a${count}` : `fx${count}`;
      const label =
        type === "video" ? `视频 ${count}` : type === "audio" ? `音频 ${count}` : `特效 ${count}`;
      return {
        tracks: [
          ...state.tracks,
          { id, type, label, muted: false, solo: false, locked: false, clips: [] },
        ],
      };
    }),

  removeTrack: (trackId) =>
    set((state) => ({
      tracks: state.tracks.filter((t) => t.id !== trackId),
    })),

  moveTrack: (trackId, direction) =>
    set((state) => {
      const idx = state.tracks.findIndex((t) => t.id === trackId);
      if (idx < 0) return state;
      const next = idx + (direction === "up" ? -1 : 1);
      if (next < 0 || next >= state.tracks.length) return state;
      const arr = [...state.tracks];
      [arr[idx], arr[next]] = [arr[next], arr[idx]];
      return { tracks: arr };
    }),

  resizeClip: (clipId, deltaPercent) =>
    set((state) => ({
      tracks: state.tracks.map((t) => ({
        ...t,
        clips: t.clips.map((c) => {
          if (c.id !== clipId) return c;
          const newWidth = Math.max(3, Math.min(100 - c.startPercent, c.widthPercent + deltaPercent));
          return { ...c, widthPercent: newWidth };
        }),
      })),
    })),

  moveClip: (clipId, direction) =>
    set((state) => {
      for (const track of state.tracks) {
        const idx = track.clips.findIndex((c) => c.id === clipId);
        if (idx < 0) continue;
        const next = idx + (direction === "left" ? -1 : 1);
        if (next < 0 || next >= track.clips.length) return state;
        const clips = [...track.clips];
        [clips[idx], clips[next]] = [clips[next], clips[idx]];
        return { tracks: state.tracks.map((t) => (t.id === track.id ? { ...t, clips } : t)) };
      }
      return state;
    }),

  setClipRange: (clipId, startPercent, widthPercent) =>
    set((state) => ({
      tracks: state.tracks.map((t) => ({
        ...t,
        clips: t.clips.map((c) =>
          c.id === clipId
            ? {
                ...c,
                startPercent: Math.max(0, Math.min(100 - widthPercent, startPercent)),
                widthPercent: Math.max(3, Math.min(100, widthPercent)),
              }
            : c
        ),
      })),
    })),

  removeClip: (clipId) =>
    set((state) => ({
      tracks: state.tracks.map((t) => ({
        ...t,
        clips: t.clips.filter((c) => c.id !== clipId),
      })),
      selectedClipId: state.selectedClipId === clipId ? null : state.selectedClipId,
    })),

  swapClipRange: (clipId, otherClipId) =>
    set((state) => {
      let tracks = state.tracks.map((track) => {
        const a = track.clips.find((c) => c.id === clipId);
        const b = track.clips.find((c) => c.id === otherClipId);
        if (!a || !b) return track;

        const clips = track.clips.map((c) => {
          if (c.id === a.id) {
            return { ...c, startPercent: b.startPercent, widthPercent: b.widthPercent };
          }
          if (c.id === b.id) {
            return { ...c, startPercent: a.startPercent, widthPercent: a.widthPercent };
          }
          return c;
        });

        return { ...track, clips };
      });

      return { tracks };
    }),

  splitClipAt: (clipId, percent) =>
    set((state) => {
      const tracks = state.tracks.map((track) => {
        const idx = track.clips.findIndex((c) => c.id === clipId);
        if (idx === -1) return track;

        const clips = [...track.clips];
        const clip = clips[idx];
        const clipStart = clip.startPercent;
        const clipEnd = clip.startPercent + clip.widthPercent;

        // 只有当播放头在片段内部时才切割，避免在边界重复创建零宽度片段
        if (percent <= clipStart + 0.1 || percent >= clipEnd - 0.1) {
          return track;
        }

        const leftWidth = percent - clipStart;
        const rightWidth = clipEnd - percent;

        const leftClip: TimelineClip = {
          ...clip,
          widthPercent: leftWidth,
        };

        const rightClip: TimelineClip = {
          ...clip,
          id: `${clip.id}_split_${Date.now()}`,
          startPercent: percent,
          widthPercent: rightWidth,
        };

        clips.splice(idx, 1, leftClip, rightClip);

        return {
          ...track,
          clips,
        };
      });

      return { tracks };
    }),
}));
