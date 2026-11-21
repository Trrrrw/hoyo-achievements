import { useCallback, useEffect, useRef, useState } from "react";
import {
  emptyDocument,
  loadDocument,
  mergeDocuments,
  saveDocument,
  storageKey,
  updateRecord,
  type Document,
} from "../state";
import type { Achievement, Game } from "../types";

interface InitialStorageState {
  document: Document;
  storageError: string;
}

function readInitialStorage(): InitialStorageState {
  try {
    return { document: loadDocument(), storageError: "" };
  } catch {
    return {
      document: emptyDocument(),
      storageError:
        "本地进度文件无法读取，请先导出原始数据后处理；已停止进度写入",
    };
  }
}

export function useAchievementStore() {
  const [initial] = useState(readInitialStorage);
  const [document, setDocument] = useState<Document>(initial.document);
  const [storageError, setStorageError] = useState(initial.storageError);
  const documentRef = useRef<Document>(initial.document);

  const apply = useCallback((next: Document) => {
    try {
      saveDocument(next);
      documentRef.current = next;
      setDocument(next);
      setStorageError("");
    } catch {
      setStorageError("浏览器保存失败，请检查存储空间或导出备份");
      throw new Error("浏览器保存失败");
    }
  }, []);

  const current = useCallback(
    () => mergeDocuments(documentRef.current, loadDocument()),
    [],
  );

  useEffect(() => {
    const listener = (event: StorageEvent) => {
      if (event.key !== storageKey) return;
      try {
        apply(current());
      } catch {
        /* 已显示持久化错误 */
      }
    };
    window.addEventListener("storage", listener);
    return () => window.removeEventListener("storage", listener);
  }, [apply, current]);

  const edit = useCallback(
    (
      game: Game,
      achievement: Achievement,
      patch: Parameters<typeof updateRecord>[3],
      onError: (msg: string) => void,
    ) => {
      try {
        apply(updateRecord(current(), game, achievement.id, patch));
      } catch (error) {
        onError(error instanceof Error ? error.message : "保存失败");
      }
    },
    [apply, current],
  );

  return {
    document,
    storageError,
    apply,
    current,
    edit,
  };
}
