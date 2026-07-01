import { AudioPlayer } from "@sound-booth-fx/audio-player";

type AudioPlayerConsumer = Parameters<typeof AudioPlayer.consumer>[0];
type AudioPlayerEvent = Parameters<AudioPlayerConsumer["fire"]>[0];

class AudioPlayerService {
  private readonly consumers = new Set<AudioPlayerConsumer>();
  private activeTrackId: string | null = null;

  constructor() {
    AudioPlayer.consumer({
      fire: (event: AudioPlayerEvent, ...args: unknown[]) => {
        this.fire(event, ...args);
      },
    } as AudioPlayerConsumer);
  }

  consumer(component: AudioPlayerConsumer) {
    this.consumers.add(component);
  }

  removeConsumer(component: AudioPlayerConsumer) {
    this.consumers.delete(component);
  }

  private fire(event: AudioPlayerEvent, ...args: unknown[]) {
    const eventName = String(event);
    if (
      eventName === "$audioPlayerEnded" ||
      eventName === "$audioPlayerClear"
    ) {
      this.activeTrackId = null;
    }

    for (const consumer of this.consumers) {
      consumer.fire(event, ...args);
    }
  }

  open(url: string) {
    AudioPlayer.open(url);
  }

  canInteract(): boolean {
    return AudioPlayer.canInteract;
  }

  playing(): boolean {
    return AudioPlayer.playing;
  }

  play() {
    return AudioPlayer.play();
  }

  pause() {
    AudioPlayer.pause();
  }

  playPause() {
    AudioPlayer.playPause();
  }

  skip(sec: number) {
    AudioPlayer.seek((AudioPlayer.currentTime || 0) + sec);
  }

  stop() {
    this.pause();
    const audioEl = AudioPlayer._audioEl;
    if (audioEl && AudioPlayer.src) {
      audioEl.currentTime = 0;
    }
  }

  armTrack(track: { id: string; url: string }) {
    if (this.activeTrackId !== track.id) {
      this.activeTrackId = track.id;
      this.open(track.url);
      return;
    }
  }

  onTimeUpdate(callback: () => void) {
    AudioPlayer._audioEl?.addEventListener("timeupdate", callback);
  }

  offTimeUpdate(callback: () => void) {
    AudioPlayer._audioEl?.removeEventListener("timeupdate", callback);
  }

  get currentTime() {
    return AudioPlayer.currentTime;
  }

  get duration() {
    return AudioPlayer.duration;
  }
}

export const AudioPlayerManager = new AudioPlayerService();
