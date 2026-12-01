import type { Href } from 'expo-router';
import { create } from 'zustand';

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
};

const LOG_LIMIT = 40;
const MAX_NOTICES = 3;
let noticeSeq = 0;

const useSessionStore = create<SessionState>()((set) => ({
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
}));

const getSessionState = () => useSessionStore.getState();

export { getSessionState, useSessionStore };
export type { Notice, RequestLogEntry };
