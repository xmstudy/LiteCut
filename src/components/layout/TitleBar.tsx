import { memo } from "react";
import { IconMinus, IconSquare, IconX } from "../icons/Icons";

/** Windows 自定义标题栏 */
const TitleBar = memo(function TitleBar() {
  return (
    <div className="drag-region flex h-8 items-center justify-between border-b border-border-subtle bg-surface px-3">
      {/* 左侧 LOGO + 标题 */}
      <div className="flex items-center gap-2.5">
        <div className="flex h-[18px] w-[18px] items-center justify-center rounded-[5px] bg-gradient-to-br from-accent to-purple">
          <svg
            width="10"
            height="10"
            viewBox="0 0 16 16"
            fill="none"
            stroke="#fff"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 4l5 8 5-8" />
          </svg>
        </div>
        <span className="text-[11.5px] font-medium text-text-tertiary">
          LiteCut — 旅行vlog项目
        </span>
      </div>

      {/* 右侧窗口按钮 */}
      <div className="no-drag flex">
        <button
          className="flex h-8 w-[46px] items-center justify-center text-text-tertiary transition-colors hover:bg-white/[.06] hover:text-text-secondary"
          title="最小化"
        >
          <IconMinus size={10} />
        </button>
        <button
          className="flex h-8 w-[46px] items-center justify-center text-text-tertiary transition-colors hover:bg-white/[.06] hover:text-text-secondary"
          title="最大化"
        >
          <IconSquare size={10} />
        </button>
        <button
          className="flex h-8 w-[46px] items-center justify-center text-text-tertiary transition-colors hover:bg-danger hover:text-white"
          title="关闭"
        >
          <IconX size={10} />
        </button>
      </div>
    </div>
  );
});

export default TitleBar;
