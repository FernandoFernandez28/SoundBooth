type Member = {
  socketId: string;
  userId?: string; // stable identity if you have it
  deviceType?: string;
  joinedAt: number;
};

type RoomState = {
  jamName?: string;
  roomCode: string;
  members: Map<string, Member>; // socketId -> member
  hostSocketId?: string;
  createdAt: number;
};

export const Rooms = new Map<string, RoomState>();
export const socketToRooms = new Map<string, Set<string>>();
