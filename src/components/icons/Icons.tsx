/** 统一 SVG 图标组件，stroke 风格 1.8px */

import { type SVGProps, memo } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };

const defaults: SVGProps<SVGSVGElement> = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
};

function icon(paths: React.ReactNode, displayName: string) {
  const Comp = memo(({ size = 16, className, ...rest }: P) => (
    <svg
      {...defaults}
      width={size}
      height={size}
      className={className}
      {...rest}
    >
      {paths}
    </svg>
  ));
  Comp.displayName = displayName;
  return Comp;
}

// Layout / Navigation
export const IconPlay = icon(
  <polygon points="5,3 19,12 5,21" fill="currentColor" stroke="none" />,
  "IconPlay"
);
export const IconPause = icon(
  <>
    <rect x="6" y="4" width="4" height="16" fill="currentColor" stroke="none" />
    <rect x="14" y="4" width="4" height="16" fill="currentColor" stroke="none" />
  </>,
  "IconPause"
);
export const IconSkipBack = icon(
  <>
    <polygon points="19,20 9,12 19,4" fill="currentColor" stroke="none" />
    <line x1="5" y1="4" x2="5" y2="20" strokeWidth={2} />
  </>,
  "IconSkipBack"
);
export const IconSkipForward = icon(
  <>
    <polygon points="5,4 15,12 5,20" fill="currentColor" stroke="none" />
    <line x1="19" y1="4" x2="19" y2="20" strokeWidth={2} />
  </>,
  "IconSkipForward"
);
export const IconPlus = icon(
  <>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </>,
  "IconPlus"
);
export const IconFolder = icon(
  <path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />,
  "IconFolder"
);
export const IconUpload = icon(
  <>
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
    <polyline points="17,8 12,3 7,8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </>,
  "IconUpload"
);
export const IconDownload = icon(
  <>
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
    <polyline points="7,10 12,15 17,10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </>,
  "IconDownload"
);
export const IconSave = icon(
  <>
    <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
    <polyline points="17,21 17,13 7,13 7,21" />
    <polyline points="7,3 7,8 15,8" />
  </>,
  "IconSave"
);
export const IconUndo = icon(
  <>
    <polyline points="1,4 1,10 7,10" />
    <path d="M3.51 15a9 9 0 105.64-8.36L1 10" />
  </>,
  "IconUndo"
);
export const IconRedo = icon(
  <>
    <polyline points="23,4 23,10 17,10" />
    <path d="M20.49 15a9 9 0 11-5.64-8.36L23 10" />
  </>,
  "IconRedo"
);
export const IconSettings = icon(
  <>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9c.2.65.77 1.09 1.51 1H21a2 2 0 010 4h-.09c-.74.03-1.31.47-1.51 1.09z" />
  </>,
  "IconSettings"
);
export const IconGrid = icon(
  <>
    <rect x="3" y="3" width="7" height="7" />
    <rect x="14" y="3" width="7" height="7" />
    <rect x="3" y="14" width="7" height="7" />
    <rect x="14" y="14" width="7" height="7" />
  </>,
  "IconGrid"
);
export const IconMusic = icon(
  <>
    <path d="M9 18V5l12-2v13" />
    <circle cx="6" cy="18" r="3" />
    <circle cx="18" cy="16" r="3" />
  </>,
  "IconMusic"
);
export const IconVolume = icon(
  <>
    <polygon points="11,5 6,9 2,9 2,15 6,15 11,19" />
    <path d="M19.07 4.93a10 10 0 010 14.14" />
    <path d="M15.54 8.46a5 5 0 010 7.07" />
  </>,
  "IconVolume"
);
export const IconMaximize = icon(
  <>
    <path d="M15 3h6v6" />
    <path d="M9 21H3v-6" />
    <path d="M21 3l-7 7" />
    <path d="M3 21l7-7" />
  </>,
  "IconMaximize"
);
export const IconScissors = icon(
  <>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="8" y1="6" x2="18" y2="6" />
    <line x1="6" y1="8" x2="6" y2="18" />
  </>,
  "IconScissors"
);
export const IconTrash = icon(
  <>
    <polyline points="3,6 5,6 21,6" />
    <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
  </>,
  "IconTrash"
);
export const IconLayers = icon(
  <>
    <path d="M12 2L2 7l10 5 10-5-10-5z" />
    <path d="M2 17l10 5 10-5" />
    <path d="M2 12l10 5 10-5" />
  </>,
  "IconLayers"
);
export const IconWaveform = icon(
  <>
    <path d="M2 10v4" />
    <path d="M6 6v12" />
    <path d="M10 8v8" />
    <path d="M14 4v16" />
    <path d="M18 8v8" />
    <path d="M22 10v4" />
  </>,
  "IconWaveform"
);
export const IconSearch = icon(
  <>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </>,
  "IconSearch"
);
export const IconMessage = icon(
  <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />,
  "IconMessage"
);
export const IconCheck = icon(
  <polyline points="20,6 9,17 4,12" />,
  "IconCheck"
);
export const IconX = icon(
  <>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </>,
  "IconX"
);
export const IconMinus = icon(
  <line x1="5" y1="12" x2="19" y2="12" />,
  "IconMinus"
);
export const IconSquare = icon(
  <rect x="3" y="3" width="18" height="18" rx="2" />,
  "IconSquare"
);
export const IconClock = icon(
  <>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 6v6l4 2" />
  </>,
  "IconClock"
);
