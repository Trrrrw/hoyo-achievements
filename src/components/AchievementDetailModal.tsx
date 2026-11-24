import { achievementSearchLinks } from "../achievement-search";
import type { AchievementSeries } from "../achievement-series";
import {
  recordKey,
  type Document,
  type updateRecord,
} from "../state";
import type { Achievement, Game } from "../types";
import { Icon, Overlay } from "../ui";
import { RewardList } from "./RewardList";

interface AchievementDetailModalProps {
  selected: Achievement;
  selectedSeries: AchievementSeries | undefined;
  document: Document;
  game: Game;
  storageError: boolean;
  notice: string;
  onClose: () => void;
  onSelectStage: (stage: Achievement) => void;
  onEdit: (
    achievement: Achievement,
    patch: Parameters<typeof updateRecord>[3],
  ) => void;
}

export function AchievementDetailModal({
  selected,
  selectedSeries,
  document,
  game,
  storageError,
  notice,
  onClose,
  onSelectStage,
  onEdit,
}: AchievementDetailModalProps) {
  const progress = document.records[recordKey(game, selected.id)];
  const links = achievementSearchLinks(game, selected.name);
  const hasMultipleStages =
    selectedSeries !== undefined && selectedSeries.stages.length > 1;

  return (
    <Overlay title="成就详情" onClose={onClose}>
      {notice && (
        <div className="dialog-notice" role="status">
          {notice}
        </div>
      )}

      <p className="detail-category">{selected.group_name}</p>
      <h3 className="detail-title">{selected.name}</h3>

      {hasMultipleStages && (
        <nav className="detail-stage-tabs" aria-label="成就阶段">
          {selectedSeries.stages.map((stage, index) => (
            <button
              key={stage.id}
              type="button"
              aria-pressed={stage.id === selected.id}
              onClick={() => onSelectStage(stage)}
            >
              第 {index + 1} 阶段
              {document.records[recordKey(game, stage.id)]?.completed && (
                <Icon name="check" size={14} />
              )}
            </button>
          ))}
        </nav>
      )}

      <p className="detail-description">{selected.description}</p>

      <div className="detail-reward">
        <RewardList game={game} rewards={selected.rewards} iconSize={20} />
      </div>

      <nav className="detail-search-links" aria-label="搜索成就攻略">
        <a href={links.miyoushe} target="_blank" rel="noopener noreferrer">
          <Icon name="search" size={15} />
          米游社搜索
        </a>
        <a href={links.bilibili} target="_blank" rel="noopener noreferrer">
          <Icon name="search" size={15} />
          哔哩哔哩搜索
        </a>
      </nav>

      <div className="detail-divider" />

      <label className="detail-completion">
        <input
          type="checkbox"
          disabled={storageError}
          checked={progress?.completed ?? false}
          onChange={(e) => onEdit(selected, { completed: e.target.checked })}
        />
        <span>{hasMultipleStages ? "已完成此阶段" : "已完成此成就"}</span>
      </label>

      <label className="form-field">
        完成日期
        <input
          type="date"
          aria-label="完成日期"
          disabled={!progress?.completed || storageError}
          value={progress?.date ?? ""}
          onChange={(e) => onEdit(selected, { date: e.target.value })}
        />
      </label>

      <dl className="detail-meta tabular-nums">
        <div>
          <dt>成就 ID</dt>
          <dd>{selected.id}</dd>
        </div>
        <div>
          <dt>隐藏成就</dt>
          <dd>
            {selected.hidden === null ? "未知" : selected.hidden ? "是" : "否"}
          </dd>
        </div>
        {selected.target !== null && (
          <div>
            <dt>目标数量</dt>
            <dd>{selected.target}</dd>
          </div>
        )}
        {selected.previous_id && (
          <div>
            <dt>前置成就 ID</dt>
            <dd>{selected.previous_id}</dd>
          </div>
        )}
      </dl>
    </Overlay>
  );
}
