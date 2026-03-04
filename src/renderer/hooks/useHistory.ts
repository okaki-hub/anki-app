import { useState, useEffect } from "react";
import type { HistoryEntry } from "../data/history";

type UseHistoryResult = {
  history: HistoryEntry[];
  loading: boolean;
  saveHistory: (entries: HistoryEntry[]) => Promise<void>;
};

export function useHistory(): UseHistoryResult {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.electronAPI
      .getHistory()
      .then(setHistory)
      .finally(() => setLoading(false));
  }, []);

  async function saveHistory(entries: HistoryEntry[]): Promise<void> {
    await window.electronAPI.saveHistory(entries);
    setHistory(entries);
  }

  return { history, loading, saveHistory };
}
