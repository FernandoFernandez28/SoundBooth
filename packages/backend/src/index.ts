import { Rooms } from "./state/roomState";
import BaseManager from "./service-managers/BaseManager";

// DUMMY ROOMS

const room = {
  jamName: "Fefer's Jam",
  roomCode: "12345",
  members: new Map(),
  createdAt: Date.now(),
};

const room1 = {
  jamName: "EARTH TO MARS",
  roomCode: "54321",
  members: new Map(),
  createdAt: Date.now(),
};
const room2 = {
  jamName: "FX JAM",
  roomCode: "67890",
  members: new Map(),
  createdAt: Date.now(),
};
Rooms.set(room.roomCode, room);
Rooms.set(room1.roomCode, room1);
Rooms.set(room2.roomCode, room2);

const baseManager = new BaseManager();

baseManager.init();
