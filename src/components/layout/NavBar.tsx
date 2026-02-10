import { memo } from "react";
import {
  IconPlus,
  IconFolder,
  IconGrid,
  IconUndo,
  IconRedo,
  IconSave,
  IconUpload,
} from "../icons/Icons";

/** 功能导航栏 */
const NavBar = memo(function NavBar() {
  return (
    <div className="flex h-[52px] items-center justify-between border-b border-border bg-surface px-5">
      {/* 左侧 */}
      <div className="flex items-center gap-3.5">
        <span className="flex items-center gap-1.5 bg-gradient-to-r from-accent to-purple bg-clip-text text-[17px] font-extrabold text-transparent">
          <span className="text-accent">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none">
              <polygon points="5,3 19,12 5,21" />
            </svg>
          </span>
          LiteCut
        </span>

        <div className="h-6 w-px bg-border" />

        <button className="flex items-center gap-1.5 rounded-md bg-accent px-4 py-[7px] text-xs font-semibold text-white shadow-[0_2px_12px_rgba(99,102,241,0.3)] transition-all hover:-translate-y-px hover:bg-accent-light hover:shadow-[0_4px_20px_rgba(99,102,241,0.4)]">
          <IconPlus size={14} />
          新建项目
        </button>
        <button className="flex items-center gap-1.5 rounded-md px-4 py-[7px] text-xs font-semibold text-text-secondary transition-colors hover:bg-hover hover:text-text-primary">
          <IconFolder size={14} />
          草稿箱
        </button>
        <button className="flex items-center gap-1.5 rounded-md px-4 py-[7px] text-xs font-semibold text-text-secondary transition-colors hover:bg-hover hover:text-text-primary">
          <IconGrid size={14} />
          插件市场
        </button>
      </div>

      {/* 右侧 */}
      <div className="flex items-center gap-2">
        <NavIconBtn title="撤销 Ctrl+Z">
          <IconUndo size={14} />
        </NavIconBtn>
        <NavIconBtn title="重做 Ctrl+Y">
          <IconRedo size={14} />
        </NavIconBtn>
        <NavIconBtn title="保存 Ctrl+S">
          <IconSave size={14} />
        </NavIconBtn>
        <div className="h-6 w-px bg-border" />
        <button className="flex items-center gap-1.5 rounded-md bg-accent2 px-5 py-[7px] text-xs font-semibold text-white shadow-[0_2px_12px_rgba(249,115,22,0.25)] transition-all hover:-translate-y-px hover:bg-orange-400">
          <IconUpload size={14} />
          导出
        </button>
      </div>
    </div>
  );
});

function NavIconBtn({
  children,
  title,
}: {
  children: React.ReactNode;
  title: string;
}) {
  return (
    <button
      title={title}
      className="flex h-[34px] w-[34px] items-center justify-center rounded-md text-text-tertiary transition-colors hover:bg-hover hover:text-text-secondary"
    >
      {children}
    </button>
  );
}

export default NavBar;
