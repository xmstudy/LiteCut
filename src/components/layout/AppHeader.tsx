import { memo, useState, useCallback, useEffect, useRef } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { useEditorStore } from "@/store/useEditorStore";
import type { LucideIcon } from "lucide-react";
import {
  FilePlus,
  FolderOpen,
  Save,
  Download,
  Undo2,
  Redo2,
  Scissors,
  Copy,
  ClipboardPaste,
  PanelLeft,
  PanelRight,
  LayoutGrid,
  Plug,
  Store,
  HelpCircle,
  Info,
  Keyboard,
  Minus,
  Square,
  X,
  Plus,
  FolderOpen as FolderIcon,
  LayoutGrid as GridIcon,
  Upload,
  Minimize2,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type MenuItemEntry =
  | { label: string; shortcut?: string; icon?: LucideIcon }
  | { separator: true };

function isSeparator(item: MenuItemEntry): item is { separator: true } {
  return "separator" in item && item.separator === true;
}

const MENUS: { label: string; items: MenuItemEntry[] }[] = [
  {
    label: "文件(F)",
    items: [
      { label: "新建项目", shortcut: "Ctrl+N", icon: FilePlus },
      { label: "打开项目...", shortcut: "Ctrl+O", icon: FolderOpen },
      { label: "保存", shortcut: "Ctrl+S", icon: Save },
      { label: "另存为...", shortcut: "Ctrl+Shift+S" },
      { separator: true },
      { label: "导出", shortcut: "Ctrl+E", icon: Download },
      { separator: true },
      { label: "退出", shortcut: "Alt+F4" },
    ],
  },
  {
    label: "编辑(E)",
    items: [
      { label: "撤销", shortcut: "Ctrl+Z", icon: Undo2 },
      { label: "重做", shortcut: "Ctrl+Y", icon: Redo2 },
      { separator: true },
      { label: "剪切", shortcut: "Ctrl+X", icon: Scissors },
      { label: "复制", shortcut: "Ctrl+C", icon: Copy },
      { label: "粘贴", shortcut: "Ctrl+V", icon: ClipboardPaste },
      { separator: true },
      { label: "删除", shortcut: "Del" },
    ],
  },
  {
    label: "视图(V)",
    items: [
      { label: "素材库", shortcut: "Ctrl+1", icon: PanelLeft },
      { label: "插件面板", shortcut: "Ctrl+2", icon: PanelRight },
      { label: "时间轴", shortcut: "Ctrl+3", icon: LayoutGrid },
      { separator: true },
      { label: "全屏预览", shortcut: "F11" },
    ],
  },
  {
    label: "插件(P)",
    items: [
      { label: "已安装插件", icon: Plug },
      { label: "插件市场", shortcut: "Ctrl+Shift+P", icon: Store },
      { separator: true },
      { label: "插件设置..." },
    ],
  },
  {
    label: "帮助(H)",
    items: [
      { label: "使用说明", shortcut: "F1", icon: HelpCircle },
      { label: "快捷键", shortcut: "Ctrl+/", icon: Keyboard },
      { separator: true },
      { label: "关于 LiteCut", icon: Info },
    ],
  },
];

/** 顶部进度条 */
const HeaderProgress = memo(function HeaderProgress() {
  const value = 35;
  if (value <= 0) return null;
  return (
    <div className="flex h-1 w-full items-center bg-surface px-0">
      <Progress value={value} className="h-1 rounded-none bg-elevated" />
    </div>
  );
});

/** 统一顶部：第一行仅标题+窗口按钮，第二行菜单+工具栏，无白边；全屏时按钮变为“退出全屏” */
const AppHeader = memo(function AppHeader() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  /** 是否已经进入“菜单栏模式”：点击过任意一个菜单后，hover 才会联动展开其他菜单 */
  const [menuBarActive, setMenuBarActive] = useState(false);
  /** 当前打开的菜单 label（用于 click 打开 + hover 切换） */
  const [openMenuLabel, setOpenMenuLabel] = useState<string | null>(null);
  /** 菜单栏根节点，用于自定义点击外部关闭 */
  const menuBarRef = useRef<HTMLDivElement | null>(null);
  const projectName = useEditorStore((s) => s.projectName);

  const refreshFullscreen = useCallback(async () => {
    try {
      const full = await getCurrentWindow().isFullscreen();
      setIsFullscreen(full);
    } catch {
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    refreshFullscreen();
  }, [refreshFullscreen]);

  const handleMinimize = useCallback(() => {
    getCurrentWindow().minimize().catch((err) => {
      console.log(err);

    });
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    try {
      const full = await getCurrentWindow().isFullscreen();
      await getCurrentWindow().setFullscreen(!full);
      setIsFullscreen(!full);
    } catch {
      setIsFullscreen(false);
    }
  }, []);

  const handleClose = useCallback(() => {
    getCurrentWindow().close().catch(() => {});
  }, []);

  // 点击菜单栏以外区域时关闭当前菜单并退出菜单模式
  useEffect(() => {
    if (!menuBarActive || !openMenuLabel) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!target || !menuBarRef.current) return;
      if (!menuBarRef.current.contains(target)) {
        setOpenMenuLabel(null);
        setMenuBarActive(false);
      }
    };

    window.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuBarActive, openMenuLabel]);

  return (
    <header className="flex flex-col border-b border-border-subtle bg-surface">
      {/* 第一行：仅标题区 + 窗口按钮（无菜单） */}
      <div className="flex h-8 items-center">
        <div className="drag-region flex min-w-0 flex-1 items-center gap-2 pl-3" data-tauri-drag-region>
          <div className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] bg-gradient-to-br from-accent to-purple">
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
          <span className="truncate text-[11.5px] font-medium text-text-tertiary">
            LiteCut{projectName ? ` — ${projectName}` : ""}
          </span>
        </div>

        <div className="no-drag flex shrink-0">
          <button
            type="button"
            className="flex h-8 w-9 items-center justify-center text-text-tertiary hover:bg-white/[.06] hover:text-text-secondary"
            title="最小化"
            onClick={handleMinimize}
          >
            <Minus className="h-3 w-3" />
          </button>
          <button
            type="button"
            className="flex h-8 w-9 items-center justify-center text-text-tertiary hover:bg-white/[.06] hover:text-text-secondary"
            title={isFullscreen ? "退出全屏" : "全屏"}
            onClick={handleToggleFullscreen}
          >
            {isFullscreen ? (
              <Minimize2 className="h-3 w-3" />
            ) : (
              <Square className="h-3 w-3" />
            )}
          </button>
          <button
            type="button"
            className="flex h-8 w-9 items-center justify-center text-text-tertiary hover:bg-danger hover:text-white"
            title="关闭"
            onClick={handleClose}
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* 第二行：菜单栏（点击激活后，hover 可切换）+ 工具栏 */}
      <div className="flex h-9 items-center gap-2 border-t border-border-subtle px-2">
        <div
          ref={menuBarRef}
          className="flex h-8 flex-1 items-center gap-0.5"
        >
          {MENUS.map((menu) => {
            const isOpen = openMenuLabel === menu.label;
            return (
              <div key={menu.label} className="relative h-8">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    // 点击同一个已展开菜单 => 关闭并退出菜单模式
                    if (isOpen) {
                      setOpenMenuLabel(null);
                      setMenuBarActive(false);
                    } else {
                      // 点击任意菜单 => 进入菜单模式，并展开对应菜单
                      setMenuBarActive(true);
                      setOpenMenuLabel(menu.label);
                    }
                  }}
                  onMouseEnter={() => {
                    // 只有在“菜单栏模式”下才允许 hover 切换菜单
                    if (menuBarActive && !isOpen) {
                      setOpenMenuLabel(menu.label);
                    }
                  }}
                  className={cn(
                    "h-8 rounded px-2.5 py-1 text-[11.5px] font-normal text-text-tertiary outline-none",
                    "hover:bg-white/[.06] hover:text-text-secondary",
                    isOpen && "bg-white/[.06] text-text-secondary"
                  )}
                >
                  {menu.label}
                </button>

                {isOpen ? (
                  <div className="absolute left-0 top-full z-50 mt-0.5 min-w-[11rem] rounded-md border border-border-subtle bg-surface/95 py-1 shadow-lg shadow-black/40">
                    {menu.items.map((item, idx) =>
                      isSeparator(item) ? (
                        <div
                          key={`sep-${idx}`}
                          className="my-1 h-px bg-border-subtle"
                        />
                      ) : (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => {
                            // 这里之后可以接入真实命令逻辑
                            setOpenMenuLabel(null);
                            setMenuBarActive(false);
                          }}
                          className="flex w-full cursor-default select-none items-center gap-2 px-2.5 py-1.5 text-left text-xs text-text-secondary hover:bg-white/[.08] hover:text-text-primary"
                        >
                          {item.icon ? (
                            <item.icon className="h-3.5 w-3.5 opacity-70" />
                          ) : null}
                          <span>{item.label}</span>
                          {item.shortcut ? (
                            <span className="ml-auto text-[10px] tracking-widest text-muted-foreground">
                              {item.shortcut}
                            </span>
                          ) : null}
                        </button>
                      )
                    )}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <Button
            size="sm"
            className="h-7 gap-1.5 rounded-md bg-accent px-3 text-[11px] font-semibold text-white shadow-sm hover:bg-accent-light"
          >
            <Plus className="h-3.5 w-3.5" />
            新建项目
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-7 gap-1.5 rounded-md px-3 text-[11px] font-semibold text-text-secondary hover:bg-white/[.06] hover:text-text-primary"
          >
            <FolderIcon className="h-3.5 w-3.5" />
            草稿箱
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-7 gap-1.5 rounded-md px-3 text-[11px] font-semibold text-text-secondary hover:bg-white/[.06] hover:text-text-primary"
          >
            <GridIcon className="h-3.5 w-3.5" />
            插件市场
          </Button>
          <div className="mx-1 h-5 w-px bg-border" />
          <button
            type="button"
            className="flex h-7 w-7 items-center justify-center rounded text-text-tertiary hover:bg-white/[.06] hover:text-text-secondary"
            title="撤销 Ctrl+Z"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            className="flex h-7 w-7 items-center justify-center rounded text-text-tertiary hover:bg-white/[.06] hover:text-text-secondary"
            title="重做 Ctrl+Y"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            className="flex h-7 w-7 items-center justify-center rounded text-text-tertiary hover:bg-white/[.06] hover:text-text-secondary"
            title="保存 Ctrl+S"
          >
            <Save className="h-3.5 w-3.5" />
          </button>
          <div className="mx-1 h-5 w-px bg-border" />
          <Button
            size="sm"
            className="h-7 gap-1.5 rounded-md bg-accent2 px-4 text-[11px] font-semibold text-white shadow-sm hover:bg-orange-500"
          >
            <Upload className="h-3.5 w-3.5" />
            导出
          </Button>
        </div>
      </div>

      <HeaderProgress />
    </header>
  );
});

export default AppHeader;
