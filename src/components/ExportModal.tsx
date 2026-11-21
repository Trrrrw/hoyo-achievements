import type { Game } from "../types";
import { Overlay } from "../ui";

interface ExportModalProps {
  game: Game;
  canExportUiaf: boolean;
  exportFormat: "backup" | "uiaf";
  notice: string;
  onChangeFormat: (format: "backup" | "uiaf") => void;
  onExport: (format: "backup" | "uiaf") => void;
  onClose: () => void;
}

export function ExportModal({
  game,
  canExportUiaf,
  exportFormat,
  notice,
  onChangeFormat,
  onExport,
  onClose,
}: ExportModalProps) {
  return (
    <Overlay title="导出进度" onClose={onClose}>
      {notice && (
        <div className="dialog-notice" role="status">
          {notice}
        </div>
      )}

      <div className="export-options">
        <label>
          <input
            type="radio"
            name="export-format"
            value="uiaf"
            checked={exportFormat === "uiaf"}
            disabled={game !== "ys" || !canExportUiaf}
            onChange={() => onChangeFormat("uiaf")}
          />
          <span>
            <strong>原神 UIAF v1.1</strong>
            <small>仅导出原神，可与其他支持 UIAF 的工具交换进度</small>
          </span>
        </label>

        <label>
          <input
            type="radio"
            name="export-format"
            value="backup"
            checked={exportFormat === "backup"}
            onChange={() => onChangeFormat("backup")}
          />
          <span>
            <strong>全部游戏备份</strong>
            <small>完整保留本站的游戏进度与同步信息</small>
          </span>
        </label>
      </div>

      <p className="field-help">
        导入时自动识别 UIAF v1.0 / v1.1 和本站备份文件
      </p>

      <a
        className="standard-link"
        href="https://uigf.org/zh/standards/uiaf.html"
        target="_blank"
        rel="noreferrer"
      >
        查看 UIGF-Org 的 UIAF 标准 ↗
      </a>

      <div className="settings-actions">
        <button type="button" className="secondary-button" onClick={onClose}>
          取消
        </button>
        <button
          type="button"
          className="primary-button"
          onClick={() => onExport(exportFormat)}
          disabled={exportFormat === "uiaf" && (game !== "ys" || !canExportUiaf)}
        >
          导出 JSON
        </button>
      </div>
    </Overlay>
  );
}
