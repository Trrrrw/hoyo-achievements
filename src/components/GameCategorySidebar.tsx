import { useState } from "react";
import { games, type Catalog, type Game } from "../types";
import { Icon } from "../ui";

interface GameCategorySidebarProps {
  game: Game;
  group: string;
  catalog: Catalog | undefined;
  totalItems: number;
  groupCounts: Map<string, number>;
  gameIcons: Partial<Record<Game, string>>;
  onSelectGame: (game: Game) => void;
  onSelectGroup: (groupId: string) => void;
  onOpenSettings: () => void;
}

function GameBadge({ id, iconUrl }: { id: Game; iconUrl: string | undefined }) {
  const [failedUrl, setFailedUrl] = useState<string>();

  if (iconUrl && failedUrl !== iconUrl) {
    return (
      <img
        src={iconUrl}
        alt=""
        width="22"
        height="22"
        className="game-icon"
        onError={() => setFailedUrl(iconUrl)}
      />
    );
  }

  return (
    <span className="game-symbol" aria-hidden="true">
      {id === "ys" ? "✦" : id === "sr" ? "✧" : "Z"}
    </span>
  );
}

export function GameCategorySidebar({
  game,
  group,
  catalog,
  totalItems,
  groupCounts,
  gameIcons,
  onSelectGame,
  onSelectGroup,
  onOpenSettings,
}: GameCategorySidebarProps) {
  return (
    <aside className="sidebar">
      <nav className="game-tabs" aria-label="选择游戏">
        {Object.entries(games).map(([id, name]) => {
          const gameKey = id as Game;
          return (
            <button
              key={id}
              type="button"
              className={game === gameKey ? "game-tab active" : "game-tab"}
              aria-pressed={game === gameKey}
              onClick={() => onSelectGame(gameKey)}
            >
              <GameBadge id={gameKey} iconUrl={gameIcons[gameKey]} />
              <span>{name}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-caption">
        <span>成就分类</span>
        <span className="tabular-nums">{catalog?.groups.length ?? "—"}</span>
      </div>

      <nav className="category-list" aria-label="成就分类">
        <button
          type="button"
          className={`category ${group === "all" ? "active" : ""}`}
          aria-current={group === "all" ? "page" : undefined}
          onClick={() => onSelectGroup("all")}
        >
          <span className="category-icon">
            <Icon name="star" size={15} />
          </span>
          <span className="category-name">全部成就</span>
          <span className="category-count tabular-nums">
            {totalItems || "—"}
          </span>
        </button>

        {(catalog?.groups ?? []).map((g) => {
          const done = groupCounts.get(g.id) ?? 0;
          return (
            <button
              key={g.id}
              type="button"
              className={`category ${group === g.id ? "active" : ""}`}
              aria-current={group === g.id ? "page" : undefined}
              onClick={() => onSelectGroup(g.id)}
            >
              <span
                className={`category-dot ${done === g.total && g.total > 0 ? "complete" : ""}`}
                aria-hidden="true"
              />
              <span className="category-name">{g.name}</span>
              <span className="category-count tabular-nums">
                {done}
                <span> / {g.total}</span>
              </span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <span className="local-dot" />
        <span>进度保存在本机</span>
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="同步设置"
          title="同步设置"
        >
          <Icon name="settings" size={16} />
        </button>
      </div>
    </aside>
  );
}
