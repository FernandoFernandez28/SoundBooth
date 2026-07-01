export type Recording = {
  id: string;
  title: string;
  ownerName: string;
  url: string;
  sentAt?: string;
  isNew?: boolean;
  durationSec?: number;
};
