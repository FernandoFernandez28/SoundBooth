/**
 * This file defines all of the existing interfaces from Lightning Core and SDK that
 * may be added to (aka. augmented) by your Application.
 *
 * @module
 */
declare module "@lightningjs/sdk" {
  import "@lightningjs/sdk";

  /**
   * Lightning Core Augmentations
   */
  namespace Lightning {

    namespace Component {
      /**
       * These handlers augmented here will be _added_ to the existing default
       * key handlers. Be sure to name and type them appropriately. There should
       * be 4 forms of each:
       *
       * - `_capture{KeyName}`
       * - `_capture{KeyName}Release`
       * - `_handle{KeyName}`
       * - `_handle{KeyName}Release`
       *
       */
      interface DefaultKeyHandlers {
        // Examples:
        // _captureHome?(e: KeyboardEvent): boolean | void;
        // _captureHomeRelease?(e: KeyboardEvent): boolean | void;
        // _handleHome?(e: KeyboardEvent): boolean | void;
        // _handleHomeRelease?(e: KeyboardEvent): boolean | void;
      }
      /**
       * If any handlers are augmented here, the will _replace_ the default key
       * handlers declared in {@link DefaultKeyHandlers}.
       *
       * Use this if you have a radically different set of keys you'd like to
       * orient your app around.
       */
      interface CustomKeyHandlers extends DefaultKeyHandlers {
        // Examples:
        // _captureHome?(e: KeyboardEvent): boolean | void;
        // _captureHomeRelease?(e: KeyboardEvent): boolean | void;
        // _handleHome?(e: KeyboardEvent): boolean | void;
        // _handleHomeRelease?(e: KeyboardEvent): boolean | void;
        _handleBack?(
          e: KeyboardEvent
        ): boolean | void | Promise<boolean | void>;
        _handleBackRelease?(
          e: KeyboardEvent
        ): boolean | void | Promise<boolean | void>;
        _handleEnter?(
          e: KeyboardEvent
        ): boolean | void | Promise<boolean | void>;
      }

      /**
       * Fire Ancestor Definitions
       */
      interface FireAncestorsMap {
        // Examples:
        // $itemCreated(): void;
        // $firstItemCreated(): void;
        // $selectItem(arg: {item: ContentItem}): void;

        /// VideoPlayer.consumer methods
        // catch-all hook
        $audioPlayerEvent(
          eventName: VideoPlayerEvents,
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        // catch-all hook
        $audioPlayerError(errorEvent: Record<string|symbol, unknown>, currentTime: number): void;
        // specific hooks
        $audioPlayerAbort(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerCanPlay(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerCanPlayThrough(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerComplete(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerDurationChange(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerEmptied(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerEncrypted(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerEnded(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerError(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerInterruptBegin(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerInterruptEnd(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerLoad(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerLoadedData(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerLoadedMetadata(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerLoadStart(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerPause(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerPlay(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerPlaying(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerProgress(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerRatechange(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerSeeked(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerSeeking(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerStalled(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerTimeUpdate(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerVolumeChange(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerWaiting(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerClear(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;

        // missing from docs, found in HLS wrapper code
        $audioPlayerProgramDateTime(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        // missing from docs, found in DashJS wrapper code
        $audioPlayerLoaded(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
        $audioPlayerTimeAsUTC(
          videoElement: HTMLVideoElement,
          currentTime: number
        ): void;
      }
    }

    namespace Application {
      /**
       * Application Event Definitions (emitted from/onto the Lightning.Application instance)
       *
       */
      interface EventMap {
        // Examples:
        // titleLoaded(): void;
        // ratingColor(color: number): void;
        // setBackground(evt: { src: string }): void;
        // contentHeight(height: number): void;
        // backgroundLoaded(): void;
        // readyForBackground(): void;
        // itemAnimationEnded(): void;
        // setItem(evt: { item: ContentItem, direction?: -1 | 0 | 1 }): void;
        // contentHidden(): void;
      }
    }

    const Application: Application;
  }

  /**
   * Lightning SDK Router Augmentations
   */
  namespace Router {
    /**
     * App-specifc Widgets Definitions
     *
     * @remarks
     * These appear in:
     * ```ts
     * anyRouterPage.widgets.menu;
     * Router.focusWidget('Menu');
     * ```
     */
    interface CustomWidgets {
      // Examples:
      // Menu: typeof Menu;
      // Overlay: typeof OverlayComponent;
    }
  }

  /**
   * Lightning SDK Application Augmentations
   */
  namespace Application {
    /**
     * AppData (Application SDK) definitions
     */
    export interface AppData {}
  }

  interface AppData extends Application.AppData {}

  /**
   * ---
   *
   * A common feature of TV Apps is to play videos.
   *
   * The {@link VideoPlayer} plugin offers a convenient interface for interacting with
   * the video player of the STB. You can use it to open and play / pause
   * videos. Additionally, it provides APIs that you can use to, for example,
   * control the size of the video player.
   *
   * The {@link VideoPlayer} plugin has a built-in integration with the
   * {@link https://github.com/Metrological/metrological-sdk/blob/master/docs/plugins/metrics.md Metrics}
   * plugin. It automatically sends statistics for various
   * {@link https://github.com/Metrological/metrological-sdk/blob/master/docs/plugins/videoplayer.md#events media events}
   * (for example: canplay, play, pause, seeking, seeked).
   *
   * *Although it is possible to implement a fully custom video playback
   * solution, the use of the{@link VideoPlayer} plugin from the SDK is highly
   * recommended.*
   *
   * The first time that you interact with the {@link VideoPlayer} plugin, a `<video>`
   * tag is created automatically.
   */
  interface AudioPlayer {

    /**
     * ---
     *
     * Unsets the `src` of the {@link VideoPlayer} (without hiding it from
     * view).
     *
     * @example
     * ```ts
     * VideoPlayer.clear();
     * ```
     *
     * ---
     *
     * @returns {void | Promise<void>}
     *
     */
    clear: () =>  void | Promise<void>;
    /**
     * ---
     *
     * Unsets the `src` of {@link VideoPlayer} and then hides it from view.
     *
     * @example
     * ```ts
     * VideoPlayer.close();
     * ```
     *
     * ---
     *
     */
    close: () => void;
    /**
     * ---
     *
     * Defines which Lightning component is consuming media {@link https://github.com/Metrological/metrological-sdk/blob/master/docs/plugins/videoplayer.md#events events}
     * that are emitted by the {@link VideoPlayer} class.
     *
     *
     * In the component's `_firstActive` (or `_init`) lifecycle event, you can
     * pass a reference to the component that should be set as the *consumer*.
     *
     * Only one component can consume {@link VideoPlayer} events at the
     * same time.
     *
     * @example
     * ```ts
     * import { Lightning, VideoPlayer } from '@lightningjs/sdk'
     *
     * class Player extends Lightning.Component {
     *   _firstActive() {
     *     VideoPlayer.consumer(this)
     *   }
     * }
     * ```
     *
     * ---
     *
     * @param {import("./VideoPlayer/types").Consumer} component
     * @returns {void}
     */
    consumer: (component: import("./VideoPlayer/types").Consumer) => void;

    /**
     * ---
     *
     * The default sequence for loading a new video in the {@link VideoPlayer}
     * plugin is to set the src of the Video tag and subsequently call `load()`
     * on the Video tag.
     *
     * If you want to have more control over the loading sequence, you can use
     * the {@link VideoPlayer.loader()} function to override the default loading
     * behavior. This can be useful when you want to implement a custom video
     * client library (such as HLS.js or ShakaPlayer) in combination with the
     * SDK's {@link VideoPlayer} plugin.
     *
     * The loader method accepts a custom loader function as its only argument.
     * The custom loader function is invoked every time a new video is opened
     * (via {@link VideoPlayer.open()}). The custom loader function has to return
     * a Promise that is resolved as soon as the Video tag is ready to receive a
     * play event.
     *
     * The custom loader function receives three arguments:
     *
     * - The url passed to the `open()` method
     * - A reference to the video tag
     * - An optional configuration object (passed as the second argument of the
     *   `open()` method)
     *
     * The loader function will stay configured between video opens, but you can
     * reinstantiate it for every open if needed.
     *
     * If you want to unset the custom loader, simply call
     * {@link VideoPlayer.loader()} without passing any argument.
     *
     * @example
     * ```ts
     * const videoUrl = 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
     *
     * // Note: this is in fact the default loader function
     * const myLoader = (url, videoEl, config) => {
     *   return new Promise(resolve => {
     *     videoEl.setAttribute('src', url)
     *     videoEl.load()
     *     resolve()
     *   })
     * }
     *
     * VideoPlayer.loader(myLoader)
     * VideoPlayer.open(url)
     * ```
     *
     * ---
     *
     * @param {((loaderFn: import("./VideoPlayer/types").LoaderFn | null) => void) | undefined} loader
     */
    loader?: (loaderFn: import("./VideoPlayer/types").LoaderFn | null) => void;
    /**
     * ---
     *
     * Sets the loop state of the {@link VideoPlayer}.
     *
     * The `loop` method accepts a Boolean as its single argument. When passed
     * `true` (or when omitted), it instructs the {@link VideoPlayer} to loop
     * (i.e., to restart the current video when it reaches the end). When passed
     * `false`, it instructs the {@link VideoPlayer} to *not* loop the video.
     *
     * @example
     * ```ts
     * // loop a video
     * VideoPlayer.loop()
     * // unloop a video
     * VideoPlayer.loop(false)
     * ```
     *
     * ---
     *
     * @param {boolean} [loop=true]
     */
    loop: (looped?: boolean) => void;
    /**
     * ---
     *
     * Mutes or unmutes the {@link VideoPlayer}, depending on its current state.
     *
     * The `mute` method accepts a Boolean as its single argument. When passed
     * `true` (or when omitted), it mutes the {@link VideoPlayer}. When passed
     * `false`, it sets the {@link VideoPlayer} to unmuted.
     *
     * @example
     * ```ts
     * // mute a video
     * VideoPlayer.mute()
     * // unmute a video
     * VideoPlayer.mute(false)
     * ```
     *
     * ---
     *
     * @param {boolean} [muted=true]
     */
    mute: (muted?: boolean) => void;
    /**
     * ---
     *
     * Opens a video (specified as a URL string) and starts playing it as soon
     * as the {@link VideoPlayer} has buffered enough to begin.
     *
     * @example
     * ```ts
     * const videoUrl = 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';
     * VideoPlayer.open(videoUrl);
     * ```
     *
     * ---
     *
     * @param {string} url
     * @param {Partial<import("./VideoPlayer/types").Config>} config
     * @returns {void}
     */
    open: (url: string, config?: Partial<import("./VideoPlayer/types").Config>) => void;
    /**
     * ---
     *
     * Plays the currently loaded video.
     *
     * @example
     * ```ts
     * VideoPlayer.play();
     * ```
     *
     * ---
     *
     */
    play: () => void;
    /**
     * ---
     *
     * Pauses the video that is currently playing.
     *
     * @example
     * ```ts
     * const videoUrl = 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';
     * VideoPlayer.open(videoUrl);
     *
     * // pause the video after 5 seconds
     * setTimeout(() => {
     *   VideoPlayer.pause()
     * }, 5000);
     * ```
     *
     * ---
     *
     */
    pause: () => void;
    /**
     * ---
     *
     * Pauses or plays the {@link VideoPlayer}, depending on its current state.
     *
     * If a video is currently playing, the method pauses it. And, vice versa,
     * it plays a video that is currently paused.
     *
     * @example
     * ```ts
     * VideoPlayer.playPause()
     * ```
     *
     * ---
     *
     */
    playPause: () => void;
    /**
     * ---
     *
     * Sets the x and y position of the {@link VideoPlayer}.
     *
     * Both values must be positive or negative absolute numbers.
     *
     * They both default to `0`.
     *
     * ---
     *
     * @param {number} [top=0] The default value is `0`
     * @param {number} [left=0] The default value is `0`
     * @returns {void}
     */
    position: (top?: number, left?: number) => void;
    /**
     * ---
     *
     * Stops the video that is currently playing, and restarts it from the
     * beginning.
     *
     * @example
     * ```ts
     * VideoPlayer.open(videoUrl)
     *
     * // reload video after 5 seconds
     * setTimeout(() => {
     *   VideoPlayer.reload()
     * }, 5000);
     * ```
     *
     * ---
     *
     * @param {string} [videoUrl]
     */
    reload: (videoUrl?: string) => void;
    /**
     * ---
     *
     * Sets the current time of the {@link VideoPlayer} to the specified time in
     * seconds.
     *
     * The `seek` method accepts the time in seconds as its single argument.
     * Negative numbers are automatically rounded up to `0`.
     *
     * If the value exceeds the duration of the video, it rounds the value down
     * and jumps straight to the end of the video.
     *
     * @example
     * ```ts
     * // seek to 20 seconds
     * VideoPlayer.seek(20);
     * // seek to 150 seconds
     * VideoPlayer.seek(150);
     * // seek to end of video (assuming the video is shorter than 1000 seconds)
     * VideoPlayer.seek(1000);
     * ```
     *
     * ---
     *
     * @param {number} to
     */
    seek: (time: number) => void;
    /**
     * ---
     *
     * Jumps a specified number of seconds forward or backward from the video's
     * current time.
     *
     * The `skip` method accepts the number of seconds to jump as its single
     * argument. A positive value will have it jump forwards, a negative value
     * will have it jump backward.
     *
     * If a jump backward would result in a value below `0` (for example, jump
     * `-20` seconds when the video is only still at `10` seconds), the `skip`
     * method automatically rounds up to `0`.
     *
     * Similarly, if you jump further than the duration of the video, the `skip`
     * method rounds down the value and goes straight to the end of the video.
     *
     * @example
     * ```ts
     * // skip forward 20 seconds
     * VideoPlayer.skip(20);
     *
     * // skip backward 20 seconds
     * VideoPlayer.skip(-20);
     * ```
     *
     * ---
     *
     * @param {number} seconds
     */
    skip: (seconds: number) => void;
    /**
     * ---
     *
     * The default sequence for unloading a video in the {@link VideoPlayer}
     * plugin is to remove the `src` of the Video tag and subsequently call
     * `load()` on the Video tag.
     *
     * If you want to have more control over the unloading sequence, you can use
     * the {@link VideoPlayer.unloader()}` function to override the default
     * unloading behavior. This can be useful when you've utilized the loader
     * method to specify custom loading functionality. For example, you might
     * want to make sure that an instance of `HLS.js` is properly destroyed and
     * cleaned up in the custom unloading function.
     *
     * The unloader method accepts a custom unloader function as its only
     * argument. The custom unloader function is invoked every time the
     * {@link VideoPlayer.clear()} or {@link VideoPlayer.close()} method is
     * called.
     *
     * The custom unloader function has to return a `Promise` that is resolved
     * as soon as the video player is properly cleaned up. The custom unloader
     * function receives a reference to the video tag as its only argument.
     *
     * The unloader function will stay configured between video opens, but you
     * can reinstantiate it for every open if needed.
     *
     * If you want to unset the custom unloader, simply call
     * {@link VideoPlayer.unloader()} without passing any argument.
     *
     * @example
     * ```ts
     * // Note: this is in fact the default unloader function
     * const myUnloader = videoEl => {
     *   new Promise(resolve => {
     *     videoEl.removeAttribute('src')
     *     videoEl.load()
     *     resolve()
     *   })
     * };
     *
     * VideoPlayer.unloader(myUnLoader);
     * VideoPlayer.open(url);
     * ```
     *
     * ---
     *
     * @param {((unloaderFn: import("./VideoPlayer/types").UnloaderFn | null) => void) | undefined} unloaderFn
     */
    unloader?: (unloaderFn: import("./VideoPlayer/types").UnloaderFn | null) => void;

    /// --------------------------------------------------------- Public getters

    /**
     * ---
     *
     * Getter that retrieves the total duration of the current video in seconds.
     *
     * @example
     * ```ts
     * const currentTime = VideoPlayer.currentTime; // e.g. 20.01 (seconds)
     * ```
     *
     * ---
     *
     */
    readonly currentTime: number;
    /**
     * ---
     *
     * Getter that retrieves the total duration of the current video in seconds.
     *
     * @example
     * ```ts
     * const duration = VideoPlayer.duration; // e.g. 160.44 (seconds)
     * ```
     *
     * ---
     *
     */
    readonly duration: number;
    /**
     * ---
     *
     * Getter that retrieves the `mute` state of the {@link VideoPlayer}
     * (`true` or `false`).
     *
     * @example
     * ```ts
     * VideoPlayer.mute();
     * VideoPlayer.muted; // true
     *
     * VideoPlayer.mute(false);
     * VideoPlayer.muted; // false
     * ```
     *
     * ---
     *
     */
    readonly muted: boolean;
    /**
     * ---
     *
     * Getter that retrieves the *loop* state of the {@link VideoPlayer} (`true`
     * or `false`).
     *
     * @example
     * ```ts
     * VideoPlayer.loop();
     * VideoPlayer.looped; // true
     *
     * VideoPlayer.loop(false);
     * VideoPlayer.looped; // false
     * ```
     *
     * ---
     *
     */
    readonly looped: boolean;
    /**
     * ---
     *
     * Getter that retrieves the {@link VideoPlayer}'s current source (`src`).
     *
     * @example
     * ```ts
     * const videoUrl = 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
     * VideoPlayer.open(videoUrl);
     * VideoPlayer.src; // http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4
     * ```
     *
     * ---
     */
    readonly src?: string | undefined;
    /**
     * ---
     *
     * Getter that indicates whether the {@link VideoPlayer} is currently in a
     * playing state (`true`) or a paused state (`false`).
     *
     * @example
     * ```ts
     * VideoPlayer.play();
     * VideoPlayer.playing; // true
     *
     * VideoPlayer.pause();
     * VideoPlayer.playing; // false
     * ```
     *
     * ---
     *
     */
    readonly playing: boolean;
    readonly canInteract: boolean;
    // prefixed with underscore to indicate 'semi-private'
    // because it's not recommended to interact directly with the video element
    readonly _audioEl?: HTMLAudioElement;
    readonly _consumer: import("./AudioPlayer/types").Consumer | undefined;

  };
  const AudioPlayer: AudioPlayer;

  enum AudioPlayerEvents {
    abort = "Abort",
    canplay = "CanPlay",
    canplaythrough = "CanPlayThrough",
    clear = "Clear",
    durationchange = "DurationChange",
    emptied = "Emptied",
    encrypted = "Encrypted",
    ended = "Ended",
    error = "Error",
    interruptbegin = "InterruptBegin",
    interruptend = "InterruptEnd",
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
    // suspend = 'Suspend', // this one is called a looooot for some videos
    timeupdate = "TimeUpdate",
    volumechange = "VolumeChange",
    waiting = "Waiting",
    // these two are hidden inside the VideoPlayer itself ;)
    adend = "AdEnd",
    adstart = "AdStart",
  }

  /**
   * @see https://lightningjs.io/docs/#/lightning-sdk-reference/plugins/log
   */
  interface Log {
    /**
     * Invokes a `console.log` when the global definition `__DEV__` equals
     * `true`.
     *
     * The info method accepts any number of arguments.
     *
     * If the first argument is a `string`, it will be displayed as a custom
     * label instead of the default label `"info"`.
     *
     */
    info(
      label: string,
      ...data: Parameters<typeof console.info>
    ): ReturnType<typeof console.info>;
    info(
      ...data: Parameters<typeof console.info>
    ): ReturnType<typeof console.info>;

    /**
     * Invokes a `console.debug` when the global definition `__DEV__` equals
     * `true`.
     *
     * The `debug` method accepts any number of arguments.
     *
     * If the first argument is a `string`, it will be displayed as a custom
     * label instead of the default label `"debug"`.
     *
     */
    debug(
      label: string,
      ...data: Parameters<typeof console.debug>
    ): ReturnType<typeof console.debug>;
    debug(
      ...data: Parameters<typeof console.debug>
    ): ReturnType<typeof console.debug>;

    /**
     * Invokes a `console.error` when the global definition `__DEV__` equals
     * `true`.
     *
     * The `error` method accepts any number of arguments.
     *
     * If the first argument is a `string`, it will be displayed as a custom
     * label instead of the default label `"error"`.
     *
     */
    error(
      label: string,
      ...data: Parameters<typeof console.error>
    ): ReturnType<typeof console.error>;
    error(
      ...data: Parameters<typeof console.error>
    ): ReturnType<typeof console.error>;

    /**
     * Invokes a `console.warn` when the global definition `__DEV__` equals
     * `true`.
     *
     * The `warn` method accepts any number of arguments.
     *
     * If the first argument is a `string`, it will be displayed as a custom
     * label instead of the default label `"warn"`.
     *
     */
    warn(
      label: string,
      ...data: Parameters<typeof console.warn>
    ): ReturnType<typeof console.warn>;
    warn(
      ...data: Parameters<typeof console.warn>
    ): ReturnType<typeof console.warn>;
  }
  const Log: Log;

  interface Registry {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setTimeout<CB extends (...args: any[]) => any = (...args: any[]) => any>(
      cb: CB,
      timeout?: number,
      ...params: Parameters<CB>
    ): number;
    clearTimeout(timeoutId: number): void;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setInterval<CB extends (...args: any[]) => any = (...args: any[]) => any>(
      cb: CB,
      interval?: number,
      ...params: Parameters<CB>
    ): number;
    clearInterval(intervalId: number): void;
  }
  const Registry: Registry;

  interface Settings {
    get<T>(key: string, value: string): T;
    // set() // TODO
  }
  const Settings: Settings;

  /**
   * The {@link Metrics} plugin.
   *
   * @see https://github.com/Metrological/metrological-sdk/blob/master/docs/plugins/metrics.md#metrics
   */
  namespace Metrics {
    interface app {
      /**
       * ---
       *
       * Sends a metric that the App is launched (implemented automatically by
       * the SDK).
       *
       * ---
       */
      launch(): void;
      /**
       * ---
       *
       * Sends a metric that the App is loaded (implemented automatically by the
       * SDK).
       *
       * ---
       */
      loaded(): void;
      /**
       * ---
       *
       * Sends a metric that the App is ready to be used.
       *
       * ---
       */
      ready(): void;
      /**
       * ---
       *
       * Sends a metric that the App is closed (implemented automatically by the
       * SDK).
       *
       * ---
       */
      close(): void;
      /**
       * ---
       *
       * Sends a metric that an error has occurred in the App.
       *
       * ---
       *
       * @param {string} [message]
       * @param {string} [code]
       * @param {Record<string|symbol, unknown>} [params]
       */
      error(message?: string, code?: string, params?: Record<string|symbol, unknown>): void;
      /**
       * ---
       *
       * Sends a custom metric that is related to an App event.
       *
       * ---
       *
       * @param {string} name
       * @param {Record<string|symbol, unknown>} [params]
       */
      event(name: string, params?: Record<string|symbol, unknown>): void;
    }
    /// media metric works a bit different!
    /// it's a function that accepts a url and returns an object with the available metrics
    /// url is automatically passed as a param in every metric
    function media<T extends Record<string, unknown> = Record<string, unknown>>(url: string): T;
    // interface media {
    //   abort<T extends Record<string, unknown> = Record<string, unknown>>(url: string): T;
    //   canPlay<T extends Record<string, unknown> = Record<string, unknown>>(url: string): T;
    //   ended<T extends Record<string, unknown> = Record<string, unknown>>(url: string): T;
    //   pause<T extends Record<string, unknown> = Record<string, unknown>>(url: string): T;
    //   play<T extends Record<string, unknown> = Record<string, unknown>>(url: string): T;
    //   suspend<T extends Record<string, unknown> = Record<string, unknown>>(url: string): T;
    //   volumeChange<T extends Record<string, unknown> = Record<string, unknown>>(url: string): T;
    //   waiting<T extends Record<string, unknown> = Record<string, unknown>>(url: string): T;
    //   seeking<T extends Record<string, unknown> = Record<string, unknown>>(url: string): T;
    //   seeked<T extends Record<string, unknown> = Record<string, unknown>>(url: string): T;
    // }
    interface page {
      /**
       * ---
       *
       * Sends a metric that a page has been viewed.
       *
       * ---
       *
       * @param {string} name
       * @param {Record<string|symbol, unknown>} [params]
       */
      view(name: string, params?: Record<string|symbol, unknown>): void;
      /**
       * ---
       *
       * Sends a metric that a page has been left.
       *
       * ---
       *
       * @param {string} name
       * @param {Record<string|symbol, unknown>} [params]
       */
      leave(name: string, params?: Record<string|symbol, unknown>): void;
      /**
       * ---
       *
       * Sends a metric that an error has occurred when accessing a page.
       *
       * ---
       *
       * @param {string} [message]
       * @param {string} [code]
       * @param {Record<string|symbol, unknown>} [params]
       */
      error(message?: string, code?: string, params?: Record<string|symbol, unknown>): void;
      /**
       * ---
       *
       * Sends a custom metric that is related to a page event.
       *
       * ---
       *
       * @param {string} name
       * @param {Record<string|symbol, unknown>} [params]
       */
      event(name: string, params?: Record<string|symbol, unknown>): void;
    }
    interface user {
      /**
       * ---
       *
       * Sends a metric that a user has clicked on an element.
       *
       * ---
       *
       * @param {string} name
       * @param {Record<string|symbol, unknown>} [params]
       */
      click(name: string, params?: Record<string|symbol, unknown>): void;
      /**
       * ---
       *
       * Sends a metric that a user has supplied input.
       *
       * ---
       *
       * @param {string} name
       * @param {Record<string|symbol, unknown>} [params]
       */
      input(name: string, params?: Record<string|symbol, unknown>): void;
      /**
       * ---
       *
       * Sends a metric that an error has occurred related to a User event.
       *
       * ---
       *
       * @param {string} [message]
       * @param {string} [code]
       * @param {Record<string|symbol, unknown>} [params]
       */
      error(message?: string, code?: string, params?: Record<string|symbol, unknown>): void;
      /**
       * ---
       *
       * Sends a custom metric that is related to a User event.
       *
       * ---
       *
       * @param {string} name
       * @param {Record<string|symbol, unknown>} [params]
       */
      event(name: string, params?: Record<string|symbol, unknown>): void;
    }
    const app: app;
    const media: media;
    const page: page;
    const user: user;
  }

  // TODO...
  interface Ads {
    get: (config: Record<string, unknown>, consumer: VideoPlayer['_consumer']) => Promise<{
      prerolls: () => Promise<{}>
    }>
  }
  const Ads: Ads;
}
