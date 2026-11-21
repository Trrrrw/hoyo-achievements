import { games, type Game, type Group } from "../types";
import { Icon } from "../ui";

interface CollectionSummaryProps {
  game: Game;
  activeGroup: Group | undefined;
  groupCompleted: number;
  groupTotal: number;
  loading: boolean;
  onRefresh: () => void;
}

export function CollectionSummary({
  game,
  activeGroup,
  groupCompleted,
  groupTotal,
  loading,
  onRefresh,
}: CollectionSummaryProps) {
  const percent = groupTotal
    ? Math.round((groupCompleted / groupTotal) * 100)
    : 0;

  return (
    <section
      className="collection-header"
      aria-labelledby="collection-title"
    >
      <div className="collection-top">
        <div>
          <div className="collection-context">
            <span className="game-context">{games[game]}</span>
            <button
              type="button"
              className="catalog-refresh"
              aria-label="刷新成就目录"
              disabled={loading}
              onClick={onRefresh}
            >
              <Icon name="sync" size={13} />
              刷新目录
            </button>
          </div>
          <h1 id="collection-title">{activeGroup?.name ?? "全部成就"}</h1>
        </div>

        <div className="collection-stat tabular-nums">
          <strong>{groupCompleted}</strong>
          <span className="collection-stat-total"> / {groupTotal}</span>
          <span className="progress-percent">{percent}%</span>
        </div>
      </div>

      <progress
        max={Math.max(1, groupTotal)}
        value={groupCompleted}
        aria-label="当前分类完成进度"
      />
    </section>
  );
}
