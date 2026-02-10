import "./index.css";
import AppHeader from "./components/layout/AppHeader";
import MediaPanel from "./components/media/MediaPanel";
import PreviewPanel from "./components/preview/PreviewPanel";
import PluginPanel from "./components/plugins/PluginPanel";
import Timeline from "./components/timeline/Timeline";

/**
 * LiteCut 主布局
 *
 * 结构:
 * ┌────────── AppHeader (Menubar + 工具栏 + 进度条) ──────────┐
 * ├──────┬────────────┬──────────┤
 * │Media │  Preview   │ Plugin   │
 * │Panel │  Panel     │ Panel    │
 * ├──────┴────────────┴──────────┤
 * │         Timeline             │
 * └──────────────────────────────┘
 */
function App() {
  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-base">
      {/* 顶部：Menubar + 工具栏 + Progress */}
      <AppHeader />

      {/* 主内容区 (三栏) */}
      <div className="flex flex-1 min-h-0">
        <MediaPanel />
        <PreviewPanel />
        <PluginPanel />
      </div>
      {/* 底部时间轴 */}
      <Timeline />
    </div>
  );
}

export default App;
