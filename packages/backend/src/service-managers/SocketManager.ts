import { type Express } from "express";
import { Server } from "socket.io";
import { Rooms } from "../state/roomState";

export class SocketManager {
  PORT: number | null;

  app: Express | null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  server: any;

  socket: Server | null;

  constructor() {
    this.PORT = null;
    this.app = null;
    this.server = "";
    this.socket = null;
  }

  public deviceAuthJoin(
    payload: {
      roomCode: string;
      userId: string;
      deviceType: string;
    },
    socketId: string
  ) {
    const roomCode = payload.roomCode;
    const userId = payload.userId;
    const deviceType = payload.deviceType;

    if (typeof roomCode !== "string" || !roomCode.trim()) {
      this.socket?.emit("error", { message: "roomCode required" });
      return {
        access: true,
      };
    }

    // Check for jam room based on roomCode
    const room = Rooms.get(roomCode);
    if (!room) {
      // Throw error if jam room does not exist
      this.socket?.emit("JOIN_ERROR", { message: "Room does not exist!" });
      return {
        access: true,
      };
    }

    // Add member to the Jam room for online status
    room.members.set(socketId, {
      socketId: socketId,
      userId,
      deviceType,
      joinedAt: Date.now(),
    });

    return {
      pin: room.roomCode,
      jamName: room.jamName,
      access: true,
    };
  }
}
