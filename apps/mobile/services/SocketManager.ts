import { io, type Socket } from "socket.io-client";

type ServerHello = { text: string; id: string };

type ServerPong = { text: string; got: unknown };

export class SocketManager {
  socket: Socket | null;

  hostId: string;

  roomId: string;

  connectedClients: string[];

  retryCount: number;

  maxRetryCount: number;

  serverURL: string;

  constructor() {
    this.socket = null;
    this.hostId = "";
    this.roomId = "";
    this.connectedClients = [];
    this.retryCount = 0;
    this.maxRetryCount = 5;
    this.serverURL = "";
  }

  init(serverURL: string) {
    // connect to socket.io server
    this.retryCount = 0;

    this.serverURL = serverURL;

    this.socket = io(this.serverURL, {
      transports: ["websocket"],
    });

    this.socket.on("connect", () => {
      this.hostId = this.socket!.id ?? "";

      this.socket!.emit("client_ping", { from: "mobile", t: Date.now() });

      this.socket!.on("server_hello", (msg: ServerHello) => {
        console.log("📩 server_hello:", msg);
      });

      this.socket!.on("server_pong", (msg: ServerPong) => {
        console.log("📩 server_pong:", msg);
      });
    });

    // Join ack from backend after JOIN_REQ
    this.socket!.on("JOIN_AUTH", ({ pin, jamName }) => {
      console.log("📩 JOIN_AUTH:", jamName, pin);
      this.roomId = pin;
    });

    // Backward compatibility with older backend event naming.
    this.socket!.on("room_joined", ({ pin, jamName }) => {
      console.log("📩 room_joined:", jamName, pin);
      this.roomId = pin;
    });
  }

  joinRoom(roomCode: string, userId: string, deviceType: string = "mobile") {
    if (!this.socket) return;
    this.socket.emit("JOIN_REQ", { roomCode, userId, deviceType });
  }

  createRoom(jamName: string, userId: string, deviceType: string = "mobile") {
    if (!this.socket) return;
    this.socket.emit("create_room", { jamName, userId, deviceType });
  }

  leaveRoom(roomCode: string) {
    this.socket?.emit("leave_room", { roomCode });
  }

  uploadTrack() {}
  stop() {
    this.socket?.disconnect();
    this.socket = null;
  }
}
