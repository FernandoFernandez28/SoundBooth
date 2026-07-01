import { Log } from "@lightningjs/sdk";
import {
  AudioPlayerEvents,
  type AudioPlayerPlugin,
  type Config,
  type Consumer,
  type LoaderFn,
  type MediaUrl,
  type State,
  type UnloaderFn,
} from "./types";

/**
 * ---
 *
 * @param url
 * @returns
 */
export let mediaUrl: MediaUrl = (url: string) => url;

/**
 * ---
 *
 * @param {Config} config
 *
 */
export const initAudioPlayer = (config: Config) => {
  if (config.mediaUrl) {
    mediaUrl = config.mediaUrl;
  }
};

/**
 * ---
 *
 */
let audioEl: HTMLAudioElement;

/**
 * ---
 *
 */

let consumer: Consumer | undefined;

/**
 * ---
 *
 */

let customLoader: LoaderFn | null | undefined;

/**
 * ---
 *
 */

let customUnloader: UnloaderFn | null | undefined;

/**
 * ---
 *
 * @template {Config} [C=Config]
 * @param {string} url
 * @param {HTMLAudioElement} audioEl
 * @param {C | undefined} [config]
 * @returns {Promise<void>}
 */

export const loader: LoaderFn = <C extends Config = Config>(
  url: string,
  audioEl: HTMLAudioElement,
  config?: C
): Promise<void> =>
  customLoader && typeof customLoader === "function"
    ? customLoader(url, audioEl, config)
    : new Promise<void>((resolve) => {
        url = mediaUrl(url);
        audioEl.setAttribute("src", url);
        audioEl.load();
        resolve();
      });

/**
 * ---
 *
 * @param {HTMLAudioElement} audioEl
 * @returns {Promise<void>}
 */
export const unloader: UnloaderFn = (
  audioEl: HTMLAudioElement
): Promise<void> =>
  customUnloader && typeof customUnloader === "function"
    ? customUnloader(audioEl)
    : new Promise<void>((resolve) => {
        audioEl!.removeAttribute("src");
        audioEl!.load();
        resolve();
      });

export const setupAudioTag = (): HTMLAudioElement => {
  const audioEls = document.getElementsByTagName("audio");
  if (audioEls && audioEls.length) {
    return audioEls[0]!;
  }
  const audioElement = document.createElement("audio");
  audioElement.setAttribute("id", "audio-player");
  audioElement.style.position = "absolute";
  audioElement.style.zIndex = "1";
  audioElement.style.display = "none";
  audioElement.style.visibility = "hidden";
  void document.body.appendChild(audioElement);
  return audioElement;
};

const fireOnConsumer = (event: AudioPlayerEvents, ...args: unknown[]) => {
  if (consumer) {
    consumer.fire(`$audioPlayer${event}`, args, audioEl.currentTime);
    consumer.fire("$audioPlayerEvent", event, args, audioEl.currentTime);
  }
};

/**
 * ---
 *
 */
const state: State = {
  playing: false,
  skipTime: false,
  playAfterSeek: null,
};

let eventHandlers: EventListenerOrEventListenerObject =
  {} as EventListenerOrEventListenerObject;

const registerEventListeners = () => {
  const onPlay = () => {
    state.playing = true;
    fireOnConsumer(AudioPlayerEvents.play);
  };
  const onPause = () => {
    state.playing = false;
    fireOnConsumer(AudioPlayerEvents.pause);
  };
  const onEnded = () => {
    state.playing = false;
    fireOnConsumer(AudioPlayerEvents.ended);
  };
  const onTimeUpdate = () => fireOnConsumer(AudioPlayerEvents.timeupdate);
  const onDurationChange = () =>
    fireOnConsumer(AudioPlayerEvents.durationchange);
  const onSeeking = () => fireOnConsumer(AudioPlayerEvents.seeking);
  const onSeeked = () => {
    fireOnConsumer(AudioPlayerEvents.seeked);
    // resume if we were playing before seek
    if (state.playAfterSeek) audioEl.play().catch(() => {});
    state.playAfterSeek = null;
  };
  const onError = (e: Event) =>
    fireOnConsumer(AudioPlayerEvents.error, {
      audioElement: audioEl,
      event: e,
    });

  eventHandlers = {
    play: onPlay,
    pause: onPause,
    ended: onEnded,
    timeupdate: onTimeUpdate,
    durationchange: onDurationChange,
    seeking: onSeeking,
    seeked: onSeeked,
    error: onError,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any;

  Object.entries(eventHandlers).forEach(([evt, fn]) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    audioEl.addEventListener(evt, fn as any);
  });
};

/**
 *
 */
const deregisterEventListeners = (): void => {
  Log.info("AudioPlayer", "Deregistering event listeners");
  Object.keys(eventHandlers).forEach((event) => {
    audioEl.removeEventListener(
      event,
      eventHandlers[event as keyof EventListenerOrEventListenerObject]
    );
  });
  eventHandlers = {} as EventListenerOrEventListenerObject;
};

/**
 *
 */
export const audioPlayerPlugin: AudioPlayerPlugin = {
  consumer(component: Consumer): void {
    consumer = component;
  },

  loader(loaderFn: LoaderFn | null): void {
    customLoader = loaderFn;
  },

  unloader(unloaderFn: UnloaderFn | null): void {
    customUnloader = unloaderFn;
  },

  open(url: string, config: Partial<Config> = {}): void {
    if (!this.canInteract) return;

    void deregisterEventListeners();

    if (this.src === url) {
      this.clear()
        .then(() => this.open(url, config))
        .catch((e) => {
          Log.error(e);
        });
    } else {
      loader(url, audioEl, config)
        .then((loaded) => {
          registerEventListeners();

          // this.play();
          return loaded;
        })
        .catch((e) => {
          fireOnConsumer(AudioPlayerEvents.error, {
            videoElement: audioEl,
            event: e,
          });
        });
    }
  },

  reload(): void {
    if (!this.canInteract) return;
    const url = audioEl.getAttribute("src")!;
    if (!url) throw new Error();
    this.close();
    this.open(url);
  },

  close(): void {
    if (!this.canInteract) return;
    this.clear();
    deregisterEventListeners();
  },

  async clear(): Promise<void> {
    if (!this.canInteract) return Promise.resolve();
    /// pause the audio first to disable sound
    this.pause();
    return unloader(audioEl)
      .then((res) => {
        fireOnConsumer(AudioPlayerEvents.clear, { audioElement: audioEl });
        return res;
      })
      .catch((e) => {
        Log.error(e);
      });
  },

  play(): Promise<void> {
    if (!this.canInteract) return Promise.resolve();
    // if (textureMode === true) videoTexture.start();
    // return executeAsPromise(audioEl.play, null, audioEl).catch((e) => {
    //   fireOnConsumer(AudioPlayerEvents.error, {
    //     videoElement: audioEl,
    //     event: e,
    //   });
    // });
    return audioEl.play();
  },

  pause() {
    if (!this.canInteract) return;
    audioEl.pause();
  },

  playPause() {
    if (!this.canInteract) return;
    if (this.playing) {
      this.pause();
      return;
    }
    this.play();
  },

  mute(muted = true) {
    if (!this.canInteract) return;
    audioEl.muted = muted;
  },

  loop(looped = true) {
    audioEl.loop = looped;
  },

  seek(time: number) {
    if (!this.canInteract) return;
    if (!this.src) return;
    // define whether should continue to play after seek is complete (in seeked hook)
    if (state.playAfterSeek === null) {
      state.playAfterSeek = !!state.playing;
    }
    // pause before actually seeking
    this.pause();
    // currentTime always between 0 and the duration of the video (minus 0.1s to not set to the final frame and stall the video)
    audioEl.currentTime = Math.max(0, Math.min(time, this.duration - 0.1));
  },

  skip(seconds: number) {
    if (!this.canInteract) return;
    if (!this.src) return;

    state.skipTime = (+state.skipTime || audioEl.currentTime) + seconds;
    // easeExecution(() => {
    //   this.seek(+state.skipTime);
    //   state.skipTime = false;
    // }, 300);
  },

  /* Public getters */
  get duration(): number {
    return (
      audioEl && (Number.isNaN(audioEl.duration) ? Infinity : audioEl.duration)
    );
  },

  get currentTime(): number {
    return audioEl && audioEl.currentTime;
  },

  get muted(): boolean {
    return audioEl && audioEl.muted;
  },

  get looped(): boolean {
    return audioEl && audioEl.loop;
  },

  get src(): string {
    return audioEl && audioEl.getAttribute("src")!;
  },

  get playing(): boolean {
    return state.playing;
  },

  get canInteract(): boolean {
    // todo: perhaps add an extra flag wether we allow interactions (i.e. pauze, mute, etc.) during ad playback
    // return state.playingAds === false;
    return true;
  },

  // prefixed with underscore to indicate 'semi-private'
  // because it's not recommended to interact directly with the video element
  get _audioEl(): HTMLAudioElement {
    return audioEl;
  },

  get _consumer(): Consumer | undefined {
    return consumer;
  },
};

const autoSetupMixin = <T extends AudioPlayerPlugin = AudioPlayerPlugin>(
  sourceObject: Partial<T>,
  setup = () => {}
): T => {
  let ready = false;

  const doSetup = () => {
    if (ready === false) {
      setup();
      ready = true;
    }
  };

  return Object.keys(sourceObject).reduce((obj, key) => {
    if (typeof sourceObject[key as keyof typeof sourceObject] === "function") {
      obj[key] = function () {
        doSetup();
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore type unknown
        // eslint-disable-next-line prefer-rest-params
        return sourceObject[key]!.apply(sourceObject, arguments);
      };
    } else if (
      typeof Object.getOwnPropertyDescriptor(sourceObject, key)!.get ===
      "function"
    ) {
      obj.__defineGetter__(key, () => {
        doSetup();
        return Object.getOwnPropertyDescriptor(sourceObject, key)!.get!.apply(
          sourceObject
        );
      });
    } else if (
      typeof Object.getOwnPropertyDescriptor(sourceObject, key)!.set ===
      "function"
    ) {
      obj.__defineSetter__(key, function () {
        doSetup();
        return Object.getOwnPropertyDescriptor(
          sourceObject,
          key
          // @ts-expect-error type unknown
          // eslint-disable-next-line prefer-rest-params
        )!.set!.sourceObject[key].apply(sourceObject, arguments);
      });
    } else {
      obj[key] = sourceObject[key as keyof typeof sourceObject];
    }
    return obj;
  }, Object.create({} as T));
};

const audioPlayer = autoSetupMixin(audioPlayerPlugin, () => {
  audioEl = setupAudioTag();
});

export { audioPlayer as AudioPlayer };
