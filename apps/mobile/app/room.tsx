import { SocketContext } from "@/context/SocketContext"; // adjust path if needed
import {
  canCreateRoom,
  isValidPin,
  normalizeJamName,
  normalizePin,
} from "@/utils/roomForm";
import { router } from "expo-router";
import { useContext, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

export default function RoomScreen() {
  const socketManager = useContext(SocketContext);

  const [roomCode, setRoomCode] = useState("");
  const [jamName, setJamName] = useState("");
  const [status, setStatus] = useState("");

  const userId = "test-mobile"; // replace with real user id later

  const handleJoin = () => {
    const pin = normalizePin(roomCode);
    if (!socketManager?.socket) {
      setStatus("Socket not connected.");
      return;
    }
    if (!isValidPin(pin)) {
      setStatus("PIN must be exactly 5 digits.");
      return;
    }

    setStatus("Joining room...");
    socketManager.joinRoom(pin, userId, "mobile");

    const onJoined = ({ pin: joinedPin }: { pin: string }) => {
      if (joinedPin === pin) {
        setStatus("Joined room.");
        router.replace("/(tabs)");
      }
    };
    const onError = ({ message }: { message: string }) => {
      setStatus(message ?? "Unable to join room.");
    };

    socketManager.socket.once("JOIN_AUTH", onJoined);
    socketManager.socket.once("room_joined", onJoined);
    socketManager.socket.once("error", onError);
  };

  const handleCreate = () => {
    const name = normalizeJamName(jamName);
    if (!socketManager?.socket) {
      setStatus("Socket not connected.");
      return;
    }
    if (!canCreateRoom(name)) {
      setStatus("Jam name is required.");
      return;
    }

    setStatus("Creating room...");
    socketManager.createRoom(name, userId, "mobile");
    setStatus("Room created. Join with the generated PIN.");
  };

  return (
    <View style={{ flex: 1, padding: 20, gap: 12, justifyContent: "center" }}>
      <Text style={{ fontSize: 24, fontWeight: "700" }}>Jam Room</Text>

      <TextInput
        placeholder="Enter Room PIN"
        value={roomCode}
        onChangeText={setRoomCode}
        autoCapitalize="characters"
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          borderRadius: 8,
          padding: 12,
        }}
      />
      <Pressable
        onPress={handleJoin}
        style={{ padding: 12, backgroundColor: "#222", borderRadius: 8 }}
      >
        <Text style={{ color: "#fff", textAlign: "center" }}>Join Room</Text>
      </Pressable>

      <TextInput
        placeholder="Enter Jam Name"
        value={jamName}
        onChangeText={setJamName}
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          borderRadius: 8,
          padding: 12,
        }}
      />
      <Pressable
        onPress={handleCreate}
        style={{ padding: 12, backgroundColor: "#444", borderRadius: 8 }}
      >
        <Text style={{ color: "#fff", textAlign: "center" }}>Create Room</Text>
      </Pressable>

      {!!status && <Text>{status}</Text>}
    </View>
  );
}
