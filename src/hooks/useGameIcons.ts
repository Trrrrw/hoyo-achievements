import { useEffect, useState } from "react";
import { getGameIcons } from "../api";
import type { Game } from "../types";

export function useGameIcons(): Partial<Record<Game, string>> {
  const [icons, setIcons] = useState<Partial<Record<Game, string>>>({});

  useEffect(() => {
    const controller = new AbortController();
    getGameIcons(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setIcons(result);
      })
      .catch(() => {
        // 离线或接口暂不可用时静默回退到文字标识
      });
    return () => controller.abort();
  }, []);

  return icons;
}
