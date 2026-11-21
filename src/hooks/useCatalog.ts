import { useCallback, useEffect, useState } from "react";
import { getCatalog } from "../api";
import { CatalogCache } from "../catalog-cache";
import type { Achievement, Catalog, Game } from "../types";

const EMPTY_ITEMS: Achievement[] = [];

interface CatalogLoadState {
  key: string;
  catalog: Catalog | undefined;
  error: string;
}

export function useCatalog(game: Game) {
  const [cache] = useState(
    () =>
      new CatalogCache((targetGame) =>
        getCatalog(targetGame, new AbortController().signal),
      ),
  );

  const [reloadCount, setReloadCount] = useState(0);
  const [state, setState] = useState<CatalogLoadState | null>(null);
  const requestKey = `${game}:${reloadCount}`;

  useEffect(() => {
    let active = true;

    cache
      .get(game)
      .then((catalog) => {
        if (active) setState({ key: requestKey, catalog, error: "" });
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            key: requestKey,
            catalog: undefined,
            error: error instanceof Error ? error.message : "目录加载失败",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [cache, game, requestKey]);

  const current = state?.key === requestKey ? state : null;
  const catalog = current?.catalog;
  const error = current?.error ?? "";
  const loading = current === null;
  const items = catalog?.items ?? EMPTY_ITEMS;

  const refresh = useCallback(() => {
    cache.invalidate(game);
    setReloadCount((value) => value + 1);
  }, [cache, game]);

  const retry = useCallback(() => {
    setReloadCount((value) => value + 1);
  }, []);

  return {
    catalog,
    items,
    loading,
    error,
    refresh,
    retry,
  };
}
