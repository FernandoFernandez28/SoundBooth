export type Track = {
  id: string;
  roomId: string;
  ownerName: string;
  ownerAvatarUrl?: string;
  title: string;
  url?: string;
  waveformData: number[];
  //   startTimeMs: number;
  durationSec: number;
  color?: string;
  isMuted?: boolean;
  isSolo?: boolean;
};
