jest.mock("@sound-booth-fx/audio-engine", () => {
  const makeSub = () => ({ remove: jest.fn() });

  const AudioEngine = {
    addListener: jest.fn(() => makeSub()),
    requestMicPermissions: jest.fn(async () => "granted"),
    startRecording: jest.fn(async () => ({ recordingId: "test-recording-id" })),
    stopRecording: jest.fn(async () => ({
      uri: "file://test.m4a",
      durationMillis: 1234,
    })),
    playMixed: jest.fn(async () => undefined),
    stopPlayback: jest.fn(async () => undefined),
    setTrackParams: jest.fn(async () => undefined),
  };

  return { __esModule: true, default: AudioEngine };
});

jest.mock("react-native-reanimated", () => {
  const Reanimated = require("react-native-reanimated/mock");

  // Fixes some edge cases in the mock
  Reanimated.default.call = () => {};
  return Reanimated;
});

import { Animated } from "react-native";

jest.spyOn(Animated, "timing").mockImplementation((value: any, config: any) => {
  return {
    start: (cb?: any) => {
      // Immediately apply final value to avoid async updates
      value.setValue(config?.toValue ?? 0);
      cb?.({ finished: true });
    },
    stop: jest.fn(),
    reset: jest.fn(),
  } as any;
});
