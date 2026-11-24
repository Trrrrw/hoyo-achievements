import { describe, expect, it } from "vitest";
import { formatRewardItem, getRewardIcon } from "./reward-icons";

describe("reward-icons", () => {
  it("matches Genshin Primogem by item_id or name", () => {
    expect(
      getRewardIcon("ys", { item_id: "201", name: "原石", count: 5 }),
    ).toBe("/rewards/primogem.webp");
    expect(
      getRewardIcon("ys", { item_id: "201", name: null, count: 10 }),
    ).toBe("/rewards/primogem.webp");
  });

  it("matches Star Rail Stellar Jade by item_id or name", () => {
    expect(
      getRewardIcon("sr", { item_id: "Hcoin", name: "星琼", count: 20 }),
    ).toBe("/rewards/stellar-jade.webp");
    expect(
      getRewardIcon("sr", { item_id: "900001", name: "星琼", count: 5 }),
    ).toBe("/rewards/stellar-jade.webp");
  });

  it("matches ZZZ Polychrome by item_id or name", () => {
    expect(
      getRewardIcon("zzz", { item_id: "Polychrome", name: "菲林", count: 5 }),
    ).toBe("/rewards/polychrome.webp");
    expect(
      getRewardIcon("zzz", { item_id: "10", name: "菲林", count: 10 }),
    ).toBe("/rewards/polychrome.webp");
  });

  it("returns undefined for unknown reward items", () => {
    expect(
      getRewardIcon("ys", { item_id: "999999", name: "未知物品", count: 1 }),
    ).toBeUndefined();
    expect(
      getRewardIcon("sr", { item_id: "201", name: null, count: 1 }),
    ).toBeUndefined();
  });

  it("formats reward text with name fallback", () => {
    expect(formatRewardItem({ item_id: "201", name: "原石", count: 5 })).toBe(
      "原石 × 5",
    );
    expect(formatRewardItem({ item_id: "201", name: null, count: 5 })).toBe(
      "201 × 5",
    );
  });
});
