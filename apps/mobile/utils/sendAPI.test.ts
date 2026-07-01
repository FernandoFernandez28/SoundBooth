import * as FileSystem from "expo-file-system/legacy";
import { sendRecording } from "./sendAPI";

jest.mock("expo-file-system/legacy", () => ({
  __esModule: true,
  uploadAsync: jest.fn(),
  FileSystemUploadType: {
    MULTIPART: "multipart",
  },
}));

describe("sendRecording", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("uploads a recording with expected multipart fields", async () => {
    const mockedUpload = FileSystem.uploadAsync as jest.MockedFunction<
      typeof FileSystem.uploadAsync
    >;

    mockedUpload.mockResolvedValue({
      status: 200,
      body: '{"ok":true}',
      headers: {},
    } as Awaited<ReturnType<typeof FileSystem.uploadAsync>>);

    const input = {
      backendBase: "http://172.16.5.113:3001",
      uri: "file:///tmp/clip.m4a",
      roomCode: "12345",
      durationSec: 12,
      title: "My Clip",
      ownerName: "Fernando",
      isMuted: false,
      waveform: [0.1, 0.4, 0.7],
    };

    const result = await sendRecording(input);

    expect(mockedUpload).toHaveBeenCalledTimes(1);
    expect(mockedUpload).toHaveBeenCalledWith(
      "http://172.16.5.113:3001/api/recordings",
      "file:///tmp/clip.m4a",
      {
        httpMethod: "POST",
        uploadType: FileSystem.FileSystemUploadType.MULTIPART,
        fieldName: "audio",
        parameters: {
          roomCode: "12345",
          title: "My Clip",
          ownerName: "Fernando",
          durationSec: "12",
          isMuted: "false",
          waveform: "[0.1,0.4,0.7]",
        },
      }
    );
    expect(result).toEqual({
      status: 200,
      body: '{"ok":true}',
      headers: {},
    });
  });
});
