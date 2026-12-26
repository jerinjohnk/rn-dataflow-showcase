// State that lives only while the app runs: toast notices, the Lab's request log and the
// chapter 2 price ticker. A second store, not a slice of the app store, because none of
// it is saved to disk and it changes far more often than anything the user chose.
import type { Href } from 'expo-router';
import { create } from 'zustand';

// #region Types
type Notice = {
  id: number;
  tone: 'success' | 'info' | 'danger';
  title: string;
  body?: string;
  action?: { label: string; href: Href };
};

type RequestLogEntry = {
  id: number;
  method: string;
  path: string;
  state: 'pending' | 'ok' | 'error' | 'cancelled';
  status?: number;
  ms?: number;
};

type SessionState = {
  notices: {
    list: Notice[];
    actions: { posted: (notice: Omit<Notice, 'id'>) => void; dismissed: (id: number) => void };
  };
  netlog: {
    entries: RequestLogEntry[];
    actions: {
      started: (entry: RequestLogEntry) => void;
      finished: (id: number, patch: Partial<RequestLogEntry>) => void;
    };
  };
  ticker: {
    prices: number[];
    actions: { ticked: (prices: number[]) => void };
  };
};
// #endregion

const LOG_LIMIT = 40;
const MAX_NOTICES = 3;
let noticeSeq = 0;

const useSessionStore = create<SessionState>()((set) => ({
  // #region Notices
  notices: {
    list: [],
    actions: {
      posted: (notice) => {
        noticeSeq += 1;
        const id = noticeSeq;
        set((s) => ({
          notices: {
            ...s.notices,
            list: [...s.notices.list, { ...notice, id }].slice(-MAX_NOTICES),
          },
        }));
      },
      dismissed: (id) =>
        set((s) =>
          s.notices.list.some((n) => n.id === id)
            ? { notices: { ...s.notices, list: s.notices.list.filter((n) => n.id !== id) } }
            : s,
        ),
    },
  },
  // #endregion

  // #region Request log
  netlog: {
    entries: [],
    actions: {
      started: (entry) =>
        set((s) => ({
          netlog: { ...s.netlog, entries: [entry, ...s.netlog.entries].slice(0, LOG_LIMIT) },
        })),
      finished: (id, patch) =>
        set((s) => ({
          netlog: {
            ...s.netlog,
            entries: s.netlog.entries.map((e) => (e.id === id ? { ...e, ...patch } : e)),
          },
        })),
    },
  },
  // #endregion

  // #region c2:zustand-slice
  ticker: {
    prices: [],
    actions: {
      ticked: (prices) => set((s) => ({ ticker: { ...s.ticker, prices } })),
    },
  },
  // #endregion c2:zustand-slice
}));

// For code outside React (the API client, mutation callbacks).
const getSessionState = () => useSessionStore.getState();

export { getSessionState, useSessionStore };
export type { Notice, RequestLogEntry };
