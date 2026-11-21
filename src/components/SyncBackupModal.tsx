import { useState, type ReactNode } from "react";
import { ExtraSync } from "../ExtraSync";
import type { Document } from "../state";
import { Icon, Overlay } from "../ui";
import { davUrl, syncWebDav, type DavSettings } from "../webdav";

const davKey = "hoyo-achievements.webdav.v1";

function loadInitialDav(): DavSettings {
  try {
    const value = JSON.parse(localStorage.getItem(davKey) || "{}");
    return {
      url: typeof value.url === "string" ? value.url : "",
      username: typeof value.username === "string" ? value.username : "",
      password: "",
    };
  } catch {
    return { url: "", username: "", password: "" };
  }
}

interface SyncBackupModalProps {
  current: () => Document;
  apply: (document: Document) => void;
  storageError: boolean;
  notice: string;
  pwaSection: ReactNode;
  onNotify: (message: string) => void;
  onClose: () => void;
}

export function SyncBackupModal({
  current,
  apply,
  storageError,
  notice,
  pwaSection,
  onNotify,
  onClose,
}: SyncBackupModalProps) {
  const [syncChannel, setSyncChannel] = useState<"webdav" | "gist" | "file">(
    "webdav",
  );
  const [dav, setDav] = useState<DavSettings>(loadInitialDav);
  const [draftDav, setDraftDav] = useState<DavSettings>(dav);
  const [syncing, setSyncing] = useState(false);

  function saveSettings() {
    try {
      if (draftDav.url) davUrl(draftDav.url);
      localStorage.setItem(
        davKey,
        JSON.stringify({ url: draftDav.url, username: draftDav.username }),
      );
      setDav(draftDav);
      onClose();
      onNotify("同步设置已保存");
    } catch (error) {
      onNotify(error instanceof Error ? error.message : "设置保存失败");
    }
  }

  async function synchronize() {
    setSyncing(true);
    try {
      await syncWebDav(dav, current, apply);
      onNotify("个人进度同步完成");
    } catch (error) {
      onNotify(
        error instanceof Error
          ? error.message
          : "同步失败，请检查 WebDAV 地址和 CORS 配置",
      );
    } finally {
      setSyncing(false);
    }
  }

  return (
    <Overlay title="同步与备份" onClose={onClose}>
      {notice && (
        <div className="dialog-notice" role="status">
          {notice}
        </div>
      )}

      <div className="sync-channel" role="tablist" aria-label="同步渠道">
        {(
          [
            ["webdav", "WebDAV"],
            ["gist", "GitHub Gist"],
            ["file", "本地文件"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={syncChannel === value}
            onClick={() => setSyncChannel(value)}
          >
            {label}
          </button>
        ))}
      </div>

      {syncChannel === "webdav" ? (
        <div role="tabpanel">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveSettings();
            }}
          >
            <label className="form-field">
              WebDAV 进度文件地址
              <input
                type="url"
                placeholder="https://dav.example.com/hoyo-achievements.json"
                value={draftDav.url}
                onChange={(e) =>
                  setDraftDav({ ...draftDav, url: e.target.value })
                }
              />
            </label>
            <label className="form-field">
              用户名
              <input
                autoComplete="off"
                value={draftDav.username}
                onChange={(e) =>
                  setDraftDav({ ...draftDav, username: e.target.value })
                }
              />
            </label>
            <label className="form-field">
              密码
              <input
                type="password"
                autoComplete="off"
                value={draftDav.password}
                onChange={(e) =>
                  setDraftDav({ ...draftDav, password: e.target.value })
                }
              />
            </label>
            <p className="field-help">密码仅在当前页面保留，刷新后需重新填写</p>
            <details className="sync-help">
              <summary>同步服务要求</summary>
              <p>
                请先创建文件所在目录。服务需允许本站跨域 GET /
                PUT、Authorization、Content-Type、If-Match、If-None-Match，并暴露
                ETag。同步只包含个人成就进度，不包含 WebDAV 凭据。
              </p>
            </details>
            <div className="settings-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={onClose}
              >
                取消
              </button>
              <button className="primary-button" type="submit">
                保存设置
              </button>
            </div>
          </form>

          <div className="sync-now">
            <span>{dav.url ? "已配置同步地址" : "保存地址后可同步进度"}</span>
            <button
              type="button"
              className="secondary-button"
              onClick={() => void synchronize()}
              disabled={!dav.url || syncing || storageError}
            >
              <Icon name="sync" size={15} />
              {syncing ? "正在同步…" : "立即同步"}
            </button>
          </div>
        </div>
      ) : (
        <ExtraSync
          key={syncChannel}
          channel={syncChannel}
          current={current}
          apply={apply}
          disabled={storageError || syncing}
          notify={onNotify}
        />
      )}

      {pwaSection}
    </Overlay>
  );
}
