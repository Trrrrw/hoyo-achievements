import { useEffect, useMemo, useRef, useState } from "react";
import { AchievementRow } from "./AchievementRow";
import { usePwa } from "./Pwa";
import {
  filterAchievementSeries,
  groupAchievementStages,
} from "./achievement-series";
import { AchievementDetailModal } from "./components/AchievementDetailModal";
import { AppHeader } from "./components/AppHeader";
import { CollectionSummary } from "./components/CollectionSummary";
import { ExportModal } from "./components/ExportModal";
import { GameCategorySidebar } from "./components/GameCategorySidebar";
import { SyncBackupModal } from "./components/SyncBackupModal";
import { useAchievementStore } from "./hooks/useAchievementStore";
import { useCatalog } from "./hooks/useCatalog";
import { useGameIcons } from "./hooks/useGameIcons";
import { recordKey, storageKey, type updateRecord } from "./state";
import { games, type Achievement, type Game } from "./types";
import { Icon } from "./ui";
import { exportUiaf, importProgress } from "./uiaf";

const PAGE_SIZE = 20;

function formatReward(achievement: Achievement): string {
  return achievement.rewards.length
    ? achievement.rewards
        .map((r) => `${r.name ?? r.item_id} × ${r.count}`)
        .join("、")
    : "暂无奖励数据";
}

export default function App() {
  const pwa = usePwa();
  const store = useAchievementStore();

  const [game, setGame] = useState<Game>("ys");
  const [group, setGroup] = useState("all");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | "todo" | "done">("all");
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState<Achievement>();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<"backup" | "uiaf">("uiaf");
  const [notice, setNotice] = useState("");

  const importRef = useRef<HTMLInputElement>(null);
  const { catalog, items, loading, error, refresh, retry } = useCatalog(game);
  const gameIcons = useGameIcons();

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const series = useMemo(() => groupAchievementStages(items), [items]);
  const filtered = useMemo(
    () =>
      filterAchievementSeries(
        series,
        store.document,
        game,
        group,
        status,
        query,
      ),
    [series, store.document, game, group, status, query],
  );

  const filteredStages = useMemo(
    () => filtered.reduce((total, entry) => total + entry.stages.length, 0),
    [filtered],
  );

  const completedCount = useMemo(
    () =>
      items.filter(
        (item) => store.document.records[recordKey(game, item.id)]?.completed,
      ).length,
    [items, store.document, game],
  );

  const groupCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      if (store.document.records[recordKey(game, item.id)]?.completed) {
        counts.set(item.group_id, (counts.get(item.group_id) ?? 0) + 1);
      }
    }
    return counts;
  }, [items, store.document, game]);

  const activeGroup = catalog?.groups.find((g) => g.id === group);
  const groupTotal = activeGroup?.total ?? items.length;
  const groupCompleted = activeGroup
    ? (groupCounts.get(activeGroup.id) ?? 0)
    : completedCount;

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visiblePage = Math.min(page, pageCount);
  const rewardName = game === "ys" ? "原石" : game === "sr" ? "星琼" : "菲林";

  const selectedSeries = selected
    ? series.find((entry) => entry.stages.some((a) => a.id === selected.id))
    : undefined;

  const canExportUiaf = Boolean(
    catalog && !loading && !error && !store.storageError,
  );

  function handleSelectGame(nextGame: Game) {
    if (nextGame === game) return;
    setGame(nextGame);
    setGroup("all");
    setQuery("");
    setStatus("all");
    setSelected(undefined);
    setPage(1);
  }

  function handleSelectGroup(nextGroup: string) {
    setGroup(nextGroup);
    setPage(1);
  }

  function handleEdit(
    achievement: Achievement,
    patch: Parameters<typeof updateRecord>[3],
  ) {
    store.edit(game, achievement, patch, setNotice);
  }

  function handleExportProgress(format: "backup" | "uiaf" = "backup") {
    try {
      if (format === "uiaf" && (game !== "ys" || !canExportUiaf)) {
        throw new Error("请先加载原神目录再导出 UIAF");
      }
      const raw = store.storageError
        ? (localStorage.getItem(storageKey) ?? "null")
        : JSON.stringify(
            format === "uiaf" ? exportUiaf(store.current(), items) : store.current(),
            null,
            2,
          );
      const blob = new Blob([raw], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = window.document.createElement("a");
      link.href = url;
      link.download = `${format === "uiaf" ? "genshin-uiaf" : "hoyo-achievements"}-${store.storageError ? "raw-" : ""}${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      setExportOpen(false);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (exportError) {
      setNotice(
        exportError instanceof Error ? exportError.message : String(exportError),
      );
    }
  }

  return (
    <div className={`achievement-app game-${game}`}>
      <AppHeader
        storageError={Boolean(store.storageError)}
        onExportClick={() => {
          if (store.storageError) {
            handleExportProgress("backup");
          } else {
            setExportFormat(game === "ys" ? "uiaf" : "backup");
            setExportOpen(true);
          }
        }}
        onImportClick={() => importRef.current?.click()}
        onSettingsClick={() => setSettingsOpen(true)}
      />

      <div className="workspace">
        <GameCategorySidebar
          game={game}
          group={group}
          catalog={catalog}
          totalItems={items.length}
          groupCounts={groupCounts}
          gameIcons={gameIcons}
          onSelectGame={handleSelectGame}
          onSelectGroup={handleSelectGroup}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        <main className="main-content">
          <CollectionSummary
            game={game}
            activeGroup={activeGroup}
            groupCompleted={groupCompleted}
            groupTotal={groupTotal}
            loading={loading}
            onRefresh={refresh}
          />

          {store.storageError && (
            <div className="error-banner" role="alert">
              <span>{store.storageError}</span>
              <button
                type="button"
                onClick={() => handleExportProgress("backup")}
              >
                导出原始数据
              </button>
            </div>
          )}

          <div className="mobile-category">
            <label htmlFor="mobile-group">分类</label>
            <select
              id="mobile-group"
              value={group}
              onChange={(e) => handleSelectGroup(e.target.value)}
            >
              <option value="all">全部成就</option>
              {catalog?.groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}（{groupCounts.get(g.id) ?? 0}/{g.total}）
                </option>
              ))}
            </select>
          </div>

          <section className="catalog" aria-label="成就清单">
            <div className="catalog-toolbar">
              <div className="status-tabs" role="tablist" aria-label="完成状态">
                {(
                  [
                    ["all", "全部"],
                    ["todo", "未完成"],
                    ["done", "已完成"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    role="tab"
                    aria-selected={status === value}
                    className={status === value ? "active" : ""}
                    onClick={() => {
                      setStatus(value);
                      setPage(1);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="search-field">
                <Icon name="search" size={16} />
                <input
                  aria-label="搜索成就"
                  placeholder="搜索成就名称、描述或 ID"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                />
                {query && (
                  <button
                    type="button"
                    aria-label="清空搜索"
                    onClick={() => {
                      setQuery("");
                      setPage(1);
                    }}
                  >
                    <Icon name="close" size={15} />
                  </button>
                )}
              </div>
            </div>

            <div className="list-caption tabular-nums">
              <span>
                {error
                  ? "目录加载失败"
                  : loading
                    ? "正在加载成就目录…"
                    : `共 ${filtered.length} 项成就${filteredStages > filtered.length ? `（${filteredStages} 个阶段）` : ""}`}
              </span>
              <span>奖励 / {rewardName}</span>
            </div>

            {catalog?.offline && (
              <div className="offline-notice" role="status">
                正在使用离线目录 · 保存于{" "}
                {catalog.savedAt
                  ? new Date(catalog.savedAt).toLocaleDateString()
                  : "上次访问"}
                ，进度仍保存在本机
              </div>
            )}

            {error ? (
              <div className="empty-state" role="alert">
                <Icon name="sync" size={28} />
                <h2>成就目录未能加载</h2>
                <p>{error}</p>
                <button
                  type="button"
                  className="primary-button"
                  onClick={retry}
                >
                  重新加载
                </button>
              </div>
            ) : loading ? (
              <div className="loading-state" role="status">
                <span className="loading-star">
                  <Icon name="star" size={28} />
                </span>
                <p>正在加载{games[game]}成就…</p>
              </div>
            ) : !filtered.length ? (
              <div className="empty-state">
                <Icon name="search" size={28} />
                <h2>
                  {query || status !== "all"
                    ? "没有符合条件的成就"
                    : "此分类暂无成就"}
                </h2>
                <p>试试其他关键词，或查看全部成就</p>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => {
                    setQuery("");
                    setStatus("all");
                    setGroup("all");
                    setPage(1);
                  }}
                >
                  查看全部成就
                </button>
              </div>
            ) : (
              <ul className="achievement-list">
                {filtered
                  .slice(
                    (visiblePage - 1) * PAGE_SIZE,
                    visiblePage * PAGE_SIZE,
                  )
                  .map((entry) => (
                    <AchievementRow
                      key={entry.id}
                      series={entry}
                      document={store.document}
                      game={game}
                      disabled={Boolean(store.storageError)}
                      edit={handleEdit}
                      onSelect={setSelected}
                      reward={formatReward}
                    />
                  ))}
              </ul>
            )}

            {!loading && !error && filtered.length > 0 && (
              <div className="pagination tabular-nums">
                <span>
                  第 {(visiblePage - 1) * PAGE_SIZE + 1}–
                  {Math.min(visiblePage * PAGE_SIZE, filtered.length)} 项，共{" "}
                  {filtered.length} 项
                </span>
                <nav aria-label="分页">
                  <button
                    type="button"
                    disabled={visiblePage <= 1}
                    onClick={() => {
                      setPage(visiblePage - 1);
                      window.scrollTo({ top: 0 });
                    }}
                  >
                    上一页
                  </button>
                  <span>
                    {visiblePage} / {pageCount}
                  </span>
                  <button
                    type="button"
                    disabled={visiblePage >= pageCount}
                    onClick={() => {
                      setPage(visiblePage + 1);
                      window.scrollTo({ top: 0 });
                    }}
                  >
                    下一页
                  </button>
                </nav>
              </div>
            )}
          </section>

          <footer className="main-footer">
            <span>数据来自 Akasha</span>
            <span>进度保存在本机浏览器</span>
          </footer>
        </main>
      </div>

      {notice && !selected && !settingsOpen && !exportOpen && (
        <div className="toast" role="status">
          <span>{notice}</span>
          <button
            type="button"
            aria-label="关闭提示"
            onClick={() => setNotice("")}
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      )}

      {selected && (
        <AchievementDetailModal
          selected={selected}
          selectedSeries={selectedSeries}
          document={store.document}
          game={game}
          storageError={Boolean(store.storageError)}
          notice={notice}
          rewardText={formatReward(selected)}
          onClose={() => setSelected(undefined)}
          onSelectStage={setSelected}
          onEdit={handleEdit}
        />
      )}

      {settingsOpen && (
        <SyncBackupModal
          current={store.current}
          apply={store.apply}
          storageError={Boolean(store.storageError)}
          notice={notice}
          pwaSection={pwa}
          onNotify={setNotice}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {exportOpen && (
        <ExportModal
          game={game}
          canExportUiaf={canExportUiaf}
          exportFormat={exportFormat}
          notice={notice}
          onChangeFormat={setExportFormat}
          onExport={handleExportProgress}
          onClose={() => setExportOpen(false)}
        />
      )}

      <input
        ref={importRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          try {
            if (file.size > 5_000_000) throw new Error("导入文件过大");
            const imported = importProgress(
              JSON.parse(await file.text()),
              store.current(),
            );
            store.apply(imported.document);
            setNotice(
              `${imported.format}进度已合并${imported.format === "UIAF" ? "到原神" : ""}`,
            );
          } catch (importError) {
            setNotice(
              importError instanceof Error ? importError.message : "导入失败",
            );
          }
        }}
      />
    </div>
  );
}
