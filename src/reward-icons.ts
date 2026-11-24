import type { Achievement, Game } from "./types";

export type AchievementReward = Achievement["rewards"][number];

const rewardIconsByGameAndId: Partial<Record<Game, Record<string, string>>> = {
  ys: {
    "201": "/rewards/primogem.webp",
  },
  sr: {
    Hcoin: "/rewards/stellar-jade.webp",
  },
  zzz: {
    Polychrome: "/rewards/polychrome.webp",
  },
};

const rewardIconsByName: Record<string, string> = {
  原石: "/rewards/primogem.webp",
  星琼: "/rewards/stellar-jade.webp",
  菲林: "/rewards/polychrome.webp",
};

export function getRewardIcon(
  game: Game,
  reward: AchievementReward,
): string | undefined {
  const byId = rewardIconsByGameAndId[game]?.[reward.item_id];
  if (byId) return byId;
  if (reward.name && Object.hasOwn(rewardIconsByName, reward.name)) {
    return rewardIconsByName[reward.name];
  }
  return undefined;
}

export function formatRewardItem(reward: AchievementReward): string {
  return `${reward.name ?? reward.item_id} × ${reward.count}`;
}
