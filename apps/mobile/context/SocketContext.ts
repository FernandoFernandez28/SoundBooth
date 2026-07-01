// SocketContext.ts
import { createContext } from "react";
import { SocketManager } from "../services/SocketManager";

export const SocketContext = createContext<SocketManager | null>(null);
