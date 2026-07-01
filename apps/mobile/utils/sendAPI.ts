import * as FileSystem from "expo-file-system/legacy";

export type SendRecordingInput = {
  backendBase: string;
  uri: string;
  roomCode: string;
  durationSec: number;
  title: string;
  ownerName: string;
  isMuted: boolean;
  waveform: number[];
};

export async function sendRecording(recordingData: SendRecordingInput) {
  const upload = await FileSystem.uploadAsync(
    `${recordingData.backendBase}/api/recordings`,
    recordingData.uri,
    {
      httpMethod: "POST",
      uploadType: FileSystem.FileSystemUploadType.MULTIPART,
      fieldName: "audio",
      // Multipart parameters are string key-values.
      parameters: {
        roomCode: recordingData.roomCode,
        title: recordingData.title,
        ownerName: recordingData.ownerName,
        durationSec: String(recordingData.durationSec),
        isMuted: String(recordingData.isMuted),
        waveform: JSON.stringify(recordingData.waveform),
      },
    }
  );

  return upload;
}
