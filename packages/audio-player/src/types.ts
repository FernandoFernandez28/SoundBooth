export type Constructor<T> = (...args: unknown[]) => T;

export type Deconstructor = () => void;

export type Consumer = import("@lightningjs/core").Component & {
  fire: (
    event: keyof import("@lightningjs/sdk").Lightning.Component.FireAncestorsMap,
    ...args: unknown[]
  ) => void;
};

export type MediaUrl = (url: string) => string;

export type Config = {
  mediaUrl?: MediaUrl;
  audioId?: string;
  [key: string | symbol]: unknown;
};

export type LoaderFn<
  C extends Record<string | symbol, unknown> = Record<string | symbol, unknown>
> = (
  url: string,
  audioEl: HTMLAudioElement,
  config?: Partial<C> | undefined
) => Promise<void>;

export type UnloaderFn = (audioEl: HTMLAudioElement) => Promise<void>;

export type PlayerState = {
  status: number;
  duration: number;
  currentTime: number;
  playbackStarted: boolean;
};

export type State = {
  playing: boolean;
  skipTime: number | boolean;
  playAfterSeek: boolean | null;
  playerState?: Partial<PlayerState> | undefined;
};

export type Hook = () => void;

export type Hooks = {
  abort?: () => void;
  canplay?: () => void;
  canplaythrough?: () => void;
  durationchange?: () => void;
  emptied?: () => void;
  encrypted?: () => void;
  ended?: () => void;
  error?: () => void;
  interruptbegin?: () => void;
  interruptend?: () => void;
  loadeddata?: () => void;
  loadedmetadata?: () => void;
  loadstart?: () => void;
  play?: () => void;
  playing?: () => void;
  pause?: () => void;
  progress?: () => void;
  ratechange?: () => void;
  seeked?: () => void;
  seeking?: () => void;
  stalled?: () => void;
  timeupdate?: () => void;
  volumechange?: () => void;
  waiting?: () => void;
  // async
  clear?: () => Promise<void>;
};

export type AudioPlayerPlugin = {
  clear: () => Promise<void>;
  close: () => void;
  consumer: (component: Consumer) => void;
  loader?: (loaderFn: LoaderFn | null) => void;
  loop: (looped?: boolean) => void;
  mute: (muted?: boolean) => void;
  open: (url: string, config?: Partial<Config>) => void;
  /// https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/play#return_value
  play: () => Promise<void>;
  pause: () => void;
  playPause: () => void;
  reload: () => void;
  seek: (time: number) => void;
  skip: (seconds: number) => void;
  unloader?: (unloaderFn: UnloaderFn | null) => void;
  /* Public getters */
  readonly duration: number;
  readonly currentTime: number;
  readonly muted: boolean;
  readonly looped: boolean;
  readonly src?: string;
  readonly playing: boolean;
  readonly canInteract: boolean;
  // prefixed with underscore to indicate 'semi-private'
  // because it's not recommended to interact directly with the video element
  readonly _audioEl?: HTMLAudioElement;
  readonly _consumer?: Consumer | undefined;
};

export enum AudioPlayerEvents {
  /**
   * Fired when the resource was not fully loaded, but not as the result of an
   * error.
   *
   * {@link https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/abort_event MDN Reference}
   */
  abort = "Abort",
  /**
   * The browser can play the media, but estimates that not enough data has been
   * loaded to play the media up to its end without having to stop for further
   * buffering of content.
   *
   * {@link https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/canplay_event MDN Reference}
   */
  canplay = "CanPlay",
  /**
   * The browser estimates it can play the media up to its end without stopping
   * for content buffering.
   *
   * {@link https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/canplaythrough_event MDN Reference}
   */
  canplaythrough = "CanPlayThrough",
  /**
   * The rendering of an {@link https://developer.mozilla.org/en-US/docs/Web/API/OfflineAudioContext OfflineAudioContext} is terminated.
   *
   * {@link https://developer.mozilla.org/en-US/docs/Web/API/OfflineAudioContext/complete_event MDN Reference}
   */
  complete = "Complete",
  clear = "Clear",
  /**
   * Fired when the duration property has been updated.
   *
   * {@link https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/durationchange_event MDN Reference}
   */
  durationchange = "DurationChange",
  emptied = "Emptied",
  encrypted = "Encrypted",
  ended = "Ended",
  /**
   * Fired when a resource failed to load, or can't be used.
   *
   * {@link https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/error_event MDN Reference}
   */
  error = "Error",
  interruptbegin = "InterruptBegin",
  interruptend = "InterruptEnd",
  /**
   * Fires for elements containing a resource when the resource has successfully
   * loaded.
   *
   * {@link https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/load_event MDN Reference}
   */
  load = "Load",
  loadeddata = "LoadedData",
  loadedmetadata = "LoadedMetadata",
  loadstart = "LoadStart",
  pause = "Pause",
  play = "Play",
  playing = "Playing",
  progress = "Progress",
  ratechange = "Ratechange",
  seeked = "Seeked",
  seeking = "Seeking",
  stalled = "Stalled",
  // suspend = 'Suspend', // this one is called a looooot for some tags!
  timeupdate = "TimeUpdate",
  volumechange = "VolumeChange",
  waiting = "Waiting",
}
