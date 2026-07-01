import { io, type Socket } from "socket.io-client";
import { Track } from "../types/IncomingTrack.dto";

export class SocketManager {
  private static _instance: SocketManager | null = null;

  socket: Socket | null = null;
  serverURL = "";

  private constructor() {}

  static get instance(): SocketManager {
    if (!this._instance) {
      this._instance = new SocketManager();
    }
    return this._instance;
  }

  initConnect(serverURL: string) {
    if (this.socket) return;

    this.serverURL = serverURL;

    this.socket = io(this.serverURL, {
      transports: ["websocket"],
    });

    this.socket.on("connect", () => {
      this.socket!.emit("TV_PING", { from: "tv", time: Date.now() });
      this.socket!.on("server_hello", (msg: string) => {
        console.log("📩 server_hello:", msg);
      });
    });
  }

  joinRoom(pinNumber: string) {
    this.socket!.emit("JOIN_REQ", {
      roomCode: pinNumber,
      userId: "user_tv",
      devviceType: "TV",
    });
    this.socket?.on("JOIN_AUTH", (msg) => {
      console.log(msg.jamName);
    });
  }

  onJoinAuth(cb: (payload: { jamName: string; pin?: string }) => void) {
    this.socket?.on("JOIN_AUTH", cb);
  }

  onJoinError(cb: (err: { message: string }) => void) {
    this.socket?.on("JOIN_ERROR", cb);
  }

  onNewRecording(cb: (rec: Track) => void) {
    this.socket?.on("recording_added", cb);
  }
}
