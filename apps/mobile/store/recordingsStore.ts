import AsyncStorage from "@react-native-async-storage/async-storage";

import { createJSONStorage, persist } from "zustand/middleware";

import audioEngine from "@/services/audioEngine";
import { RecordingStatusEvent } from "@sound-booth-fx/audio-engine";
import { create } from "zustand";

export type RecordingItem = {
  duration: string;
  file: string;
  waveform: number[];
};

export type TrackParams = { gain: number; pan: number };

type StoreState = {
  // recording session
  recordingId: string | null;

  // library + ui selection
  recordings: RecordingItem[];
  selected: Record<string, boolean>;

  // playback
  isPlayingSelection: boolean;

  // mixer params
  trackParams: Record<string, TrackParams>;

  // live waveform (ephemeral; not persisted)
  currentWaveform: number[];
  logs: string[];

  // derived helpers
  selectedUris: () => string[];

  // actions
  setRecordingId: (id: string | null) => void;
  appendRecording: (rec: RecordingItem) => void;
  toggleSelected: (uri: string) => void;
  setSelected: (next: Record<string, boolean>) => void;

  setIsPlayingSelection: (v: boolean) => void;

  clearRecordings: () => Promise<void>;

  getParams: (uri: string) => TrackParams;
  setParams: (uri: string, params: TrackParams) => void;
  nudgeTrack: (uri: string, dg: number, dp: number) => void;

  resetCurrentWaveform: () => void;
  pushWaveformSample: (linear: number) => void;
  appendLog: (line: string) => void;
  clearLogs: () => void;

  // one-time engine listeners setup
  initEngineListeners: () => () => void;
  _engineListenersInitialized: boolean;
  removeRecording: (uri: string) => Promise<void>;
  reconcileWithDisk: () => Promise<void>;
};

// small utils
function clamp(x: number, min: number, max: number) {
  return Math.max(min, Math.min(max, x));
}

// dB (-160..0) → 0..1
function dbToLinear(db: number) {
  const linear = Math.pow(10, db / 50);
  return Math.min(1, Math.max(0, linear));
}

export const useRecordingsStore = create<StoreState>()(
  persist(
    (set, get) => ({
      recordingId: null,

      recordings: [],
      selected: {},

      isPlayingSelection: false,

      trackParams: {},

      currentWaveform: [],
      logs: [],

      selectedUris: () => {
        const { recordings, selected } = get();
        return recordings.filter((r) => !!selected[r.file]).map((r) => r.file);
      },

      setRecordingId: (id) => set({ recordingId: id }),

      appendRecording: (rec) =>
        set((s) => ({
          recordings: [...s.recordings, rec],
        })),

      toggleSelected: (uri) =>
        set((s) => ({ selected: { ...s.selected, [uri]: !s.selected[uri] } })),

      setSelected: (next) => set({ selected: next }),

      setIsPlayingSelection: (v) => set({ isPlayingSelection: v }),

      clearRecordings: async () => {
        const uris = get().recordings.map((r) => r.file);
        await Promise.allSettled(uris.map((u) => audioEngine.deleteUri(u)));
        await get().reconcileWithDisk();
        // Also clear selection/params explicitly if you want:
        set({
          recordings: [],
          selected: {},
          trackParams: {},
          currentWaveform: [],
          recordingId: null,
          isPlayingSelection: false,
        });
      },

      getParams: (uri) => get().trackParams[uri] ?? { gain: 1.0, pan: 0.0 },

      setParams: (uri, params) =>
        set((s) => ({ trackParams: { ...s.trackParams, [uri]: params } })),

      nudgeTrack: (uri, dg, dp) =>
        set((s) => {
          const cur = s.trackParams[uri] ?? { gain: 1.0, pan: 0.0 };
          const next = {
            gain: clamp(cur.gain + dg, 0.0, 2.0),
            pan: clamp(cur.pan + dp, -1.0, 1.0),
          };

          // push to native immediately
          void audioEngine.setTrackParams(uri, next.gain, next.pan);

          return { trackParams: { ...s.trackParams, [uri]: next } };
        }),

      resetCurrentWaveform: () => set({ currentWaveform: [] }),

      pushWaveformSample: (linear) =>
        set((s) => {
          const MAX_SAMPLES = 120;
          const next = [...s.currentWaveform, linear];
          if (next.length > MAX_SAMPLES)
            next.splice(0, next.length - MAX_SAMPLES);
          return { currentWaveform: next };
        }),

      appendLog: (line) =>
        set((s) => ({
          logs: [line, ...s.logs].slice(0, 200),
        })),

      clearLogs: () => set({ logs: [] }),

      _engineListenersInitialized: false,

      reconcileWithDisk: async () => {
        try {
          // Ask native “what exists on disk”
          const { uris } = await audioEngine.listRecordings();

          // Keep only recordings that still exist on disk
          set((s) => {
            const existing = new Set(uris);

            const nextRecordings = s.recordings.filter((r) =>
              existing.has(r.file)
            );

            // also clean related maps so state doesn't reference deleted files
            const nextSelected: Record<string, boolean> = {};
            for (const [k, v] of Object.entries(s.selected)) {
              if (existing.has(k)) nextSelected[k] = v;
            }

            const nextParams: typeof s.trackParams = {};
            for (const [k, v] of Object.entries(s.trackParams)) {
              if (existing.has(k)) nextParams[k] = v;
            }

            return {
              recordings: nextRecordings,
              selected: nextSelected,
              trackParams: nextParams,
            };
          });
        } catch (e) {
          console.warn("reconcileWithDisk failed", e);
        }

        // Optional: if you want UI list ordering to match disk ordering, you can sort by uris order:
        // set((s) => ({ recordings: uris.map(u => s.recordings.find(r => r.file===u)).filter(Boolean) as RecordingItem[] }))
      },

      removeRecording: async (uri) => {
        // 1) delete on disk
        await audioEngine.deleteUri(uri);

        // 2) reconcile to guarantee store reflects disk truth
        await get().reconcileWithDisk();
      },

      initEngineListeners: () => {
        // ensure we only init once (even if called by multiple screens)
        if (get()._engineListenersInitialized) return () => {};
        set({ _engineListenersInitialized: true });

        const statusSub = audioEngine.addListener(
          "onRecordingStatus",
          (e: RecordingStatusEvent) => {
            const rid = get().recordingId;
            if (!rid) return;
            if (e.recordingId !== rid) return;

            if (!e.canRecord || e.isDoneRecording) return;
            if (e.meteringDb == null) return;
            console.log("metering event received, db:", e.meteringDb); // add this
            get().pushWaveformSample(dbToLinear(e.meteringDb));
          }
        );

        const logSub = audioEngine.addListener(
          "onLog",
          (e: { message: string }) => {
            console.log("[AudioEngine]", e.message);
            get().appendLog(`[native] ${e.message}`);

            if (e.message.includes("playMixed finished")) {
              get().setIsPlayingSelection(false);
            }
          }
        );

        // return cleanup
        return () => {
          statusSub.remove();
          logSub.remove();
          set({ _engineListenersInitialized: false });
        };
      },
    }),
    {
      name: "soundbooth-recordings-store",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        recordings: state.recordings,
        selected: state.selected,
        trackParams: state.trackParams,
        recordingId: state.recordingId,
        isPlayingSelection: state.isPlayingSelection,
      }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.warn("recordingsStore rehydrate error", error);
          return;
        }
        // Don't await here; just kick it off
        void state?.reconcileWithDisk?.();
      },
    }
  )
);
