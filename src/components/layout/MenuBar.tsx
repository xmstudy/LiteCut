import { memo } from "react";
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
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

type MenuItemEntry =
  | {
      label: string;
      shortcut?: string;
      icon?: LucideIcon;
    }
  | { separator: true };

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

function isSeparator(item: MenuItemEntry): item is { separator: true } {
  return "separator" in item && item.separator === true;
}

/** Windows 标准菜单栏，使用 DropdownMenu */
const MenuBar = memo(function MenuBar() {
  return (
    <div className="flex h-7 items-center gap-0.5 border-b border-border-subtle bg-surface px-4 text-[11.5px]">
      {MENUS.map((menu) => (
        <DropdownMenu key={menu.label}>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "rounded px-2.5 py-[3px] text-text-tertiary transition-colors",
                "hover:bg-white/[.06] hover:text-text-secondary",
                "data-[state=open]:bg-white/[.06] data-[state=open]:text-text-secondary"
              )}
            >
              {menu.label}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="min-w-[11rem]">
            {menu.items.map((item, idx) =>
              isSeparator(item) ? (
                <DropdownMenuSeparator key={`sep-${idx}`} />
              ) : (
                <DropdownMenuItem
                  key={item.label}
                  onSelect={() => {}}
                  className="text-xs"
                >
                  {item.icon ? (
                    <item.icon className="h-3.5 w-3.5 opacity-70" />
                  ) : null}
                  <span>{item.label}</span>
                  {item.shortcut ? (
                    <DropdownMenuShortcut>{item.shortcut}</DropdownMenuShortcut>
                  ) : null}
                </DropdownMenuItem>
              )
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ))}
    </div>
  );
});

export default MenuBar;
