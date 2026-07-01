import fs from "fs";
import multer from "multer";
import path from "path";
import { finalMix } from "./AudioManager";
import cors from "cors";
import express, { type Express } from "express";
import http from "http";
import { Server } from "socket.io";
import { Rooms } from "../state/roomState";
import { SocketManager } from "./SocketManager";

export default class BaseManager {
  PORT: number | null;

  app: Express | null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  server: any;

  socket: Server | null;

  socketManager: SocketManager | null;

  constructor() {
    this.PORT = null;
    this.app = null;
    this.server = "";
    this.socket = null;
    this.socketManager = null;
  }

  init() {
    this.app = express();
    this.app.use(cors());
    this.app.use(express.json());

    this.app.get("/health", (_req, res) => res.json({ ok: true }));

    this.server = http.createServer(this.app);

    this.PORT = 3001;

    this.server.listen(this.PORT, () => {
      console.log(`Backend listening on ${this.PORT}`);
    });

    this.socket = new Server(this.server, {
      cors: { origin: "*" },
    });

    this.socketManager = new SocketManager();

    this.postRecordings();

    this.subscribeEventListeners();
  }

  subscribeEventListeners() {
    this.socket?.on("connection", (socket) => {
      socket.on("client_ping", (payload) => {
        socket.send(`got client_ping: ${payload}`);

        socket.emit("server_pong", { text: "Roger That!", got: payload });
      });

      socket.on("TV_PING", (msg) => {
        console.log(msg);
      });

      socket.on(
        "JOIN_REQ",
        (payload: { roomCode: string; userId: string; deviceType: string }) => {
          console.log("Join request");
          const room = this.socketManager?.deviceAuthJoin(payload, socket.id);

          if (room?.access) {
            socket.join(payload.roomCode);
            // TODO keep track of who is in Jam room - create database or use io.sockets.adapter.rooms.get('roomName')
            this.socket?.emit("JOIN_AUTH", {
              pin: room.pin,
              jamName: room.jamName,
              access: true,
            });
            console.log(`socket ${socket.id} joined room ${room.jamName} 👋`);
          } else {
            console.log(`${room?.jamName} room declined socket ${socket.id} `);
          }
        }
      );
    });
  }

  postRecordings() {
    const uploadsDir = path.resolve(process.cwd(), "uploads");
    if (!fs.existsSync(uploadsDir))
      fs.mkdirSync(uploadsDir, { recursive: true });

    const outputPath = path.resolve(process.cwd(), "uploads/output");
    if (!fs.existsSync(outputPath))
      fs.mkdirSync(outputPath, { recursive: true });

    // serve files so TV can stream them
    this.app?.use("/uploads", express.static(uploadsDir));

    const storage = multer.diskStorage({
      destination: (_req, _file, cb) => {
        cb(null, uploadsDir);
      },
      filename: (_req, file, cb) => {
        const safe = file.originalname.replace(/\s+/g, "_");
        cb(null, `${Date.now()}-${safe}`);
      },
    });
    const upload = multer({ storage });

    this.app?.post(
      "/api/recordings",
      upload.single("audio"),
      async (req, res) => {
        try {
          const roomCode = String(req.body.roomCode ?? "").trim();
          const title = String(
            req.body.title ?? req.file?.originalname ?? "Untitled"
          ).trim();
          const ownerName = String(req.body.ownerName ?? "unknown").trim();
          const isMuted = Boolean(req.body.isMuted ?? false);
          const durationSec = Number(req.body.durationSec ?? 0);
          const waveform = (() => {
            try {
              const parsed = JSON.parse(String(req.body.waveform ?? "[]"));
              return Array.isArray(parsed) ? parsed : [];
            } catch {
              return [];
            }
          })();
          if (!req.file)
            return res.status(400).json({ error: "audio required" });
          if (!roomCode)
            return res.status(400).json({ error: "roomCode required" });
          if (!Rooms.has(roomCode)) {
            return res.status(400).json({ error: "room does not exist" });
          }

          await finalMix({
            inputDir: "./uploads/", // see room folders below
            outputPath,
          });

          const recording = {
            id: req.file.filename,
            originalName: req.file.originalname,
            url: `/uploads/output/output.mp3`, // TV will use backendBase + url
            createdAt: Date.now(),
            title,
            ownerName,
            durationSec: Number.isFinite(durationSec) ? durationSec : 0,
            isMuted,
            waveform,
          };

          console.log(`recording ${req.file.filename} saved`);

          // notify TV(s) in the room
          this.socket?.to(roomCode).emit("recording_added", recording);

          res.json({ recording });
        } catch (err) {
          res.status(500).json({ error: "mix failed", err });
        }
      }
    );
  }
}
