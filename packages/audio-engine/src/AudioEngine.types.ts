export type AudioEngineViewProps = {
  url: string;
  onLoad({ nativeEvent: { url } }: { nativeEvent: { url: string } }): void;
};

export type ChangeEventPayload = { value: string };

export type AudioEngineModuleEvents = {
  onChange: (params: ChangeEventPayload) => void; // keep if you like

  onLog: (e: { message: string }) => void;

  onRecordingStatus: (e: {
    recordingId: string;
    canRecord: boolean;
    isRecording: boolean;
    isDoneRecording: boolean;
    durationMillis: number;
    meteringDb: number | null;
  }) => void;
};

export type RecordingStatusEvent = {
  recordingId: string;

  canRecord: boolean;
  isRecording: boolean;
  isDoneRecording: boolean;

  // duration so far (ms)
  durationMillis: number;

  // Like expo-av iOS metering: dB in [-160..0], or null if unavailable
  meteringDb: number | null;
};

export type StartRecordingOptions = {
  // how often native emits onRecordingStatus (ms)
  intervalMs?: number;

  // if true, native should attempt to produce meteringDb
  meteringEnabled?: boolean;
};

export type StopRecordingResult = {
  uri: string;
  durationMillis: number;
};
