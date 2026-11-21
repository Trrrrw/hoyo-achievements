import { useThemeMode } from "../theme/ThemeContext";
import { Icon } from "../ui";

interface AppHeaderProps {
  storageError: boolean;
  onExportClick: () => void;
  onImportClick: () => void;
  onSettingsClick: () => void;
}

function ThemeToggle() {
  const { mode, cycleTheme } = useThemeMode();

  const config = {
    light: { icon: "sun" as const, title: "浅色模式" },
    dark: { icon: "moon" as const, title: "深色模式" },
    system: { icon: "sun-moon" as const, title: "跟随系统" },
  }[mode];

  return (
    <button
      type="button"
      className="icon-tool-button"
      title={config.title}
      aria-label={`当前：${config.title}；点击切换主题`}
      onClick={cycleTheme}
    >
      <Icon name={config.icon} size={18} />
    </button>
  );
}

export function AppHeader({
  storageError,
  onExportClick,
  onImportClick,
  onSettingsClick,
}: AppHeaderProps) {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <a className="brand" href="/" aria-label="米游成就首页">
          <img
            src="/favicon.svg"
            alt=""
            width="32"
            height="32"
            className="brand-logo"
          />
          <span className="brand-title">米游成就</span>
        </a>

        <nav className="header-tools" aria-label="进度管理">
          <button
            type="button"
            className="quiet-button"
            aria-label="导出进度"
            onClick={onExportClick}
          >
            <Icon name="upload" size={16} />
            <span>导出</span>
          </button>
          <button
            type="button"
            className="quiet-button"
            aria-label="导入进度"
            onClick={onImportClick}
            disabled={storageError}
          >
            <Icon name="download" size={16} />
            <span>导入</span>
          </button>
          <button
            type="button"
            className="sync-button"
            aria-label="同步与备份"
            onClick={onSettingsClick}
          >
            <Icon name="sync" size={16} />
            <span>同步与备份</span>
          </button>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
