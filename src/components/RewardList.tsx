import {
  formatRewardItem,
  getRewardIcon,
  type AchievementReward,
} from "../reward-icons";
import type { Game } from "../types";
import { Icon } from "../ui";

interface RewardListProps {
  game: Game;
  rewards: AchievementReward[];
  iconSize?: number;
}

export function RewardList({
  game,
  rewards,
  iconSize = 18,
}: RewardListProps) {
  if (!rewards.length) {
    return (
      <span className="reward-item">
        <Icon name="star" size={iconSize} />
        <span>暂无奖励数据</span>
      </span>
    );
  }

  return (
    <>
      {rewards.map((item, index) => {
        const iconUrl = getRewardIcon(game, item);
        return (
          <span key={`${item.item_id}-${index}`} className="reward-item">
            {iconUrl ? (
              <img
                className="reward-icon"
                src={iconUrl}
                alt=""
                width={iconSize}
                height={iconSize}
                decoding="async"
                aria-hidden="true"
              />
            ) : (
              <Icon name="star" size={iconSize} />
            )}
            <span>{formatRewardItem(item)}</span>
          </span>
        );
      })}
    </>
  );
}
