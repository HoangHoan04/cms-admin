import { enumData } from "@/common/enums";
import { API_ENDPOINTS, API_ROUTES } from "@/services";
import { useUser } from "@/store/authStore";
import { useToast } from "@/store/toastStore";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";

interface DeviceCommandAckPayload {
  commandId: string;
  deviceId: string;
  deviceName: string;
  commandType: string;
  status: "ACKED" | "FAILED";
  failedReason?: string;
}

export function useDeviceSocket() {
  const user = useUser();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!user?.id) return;

    const socket = io(API_ROUTES.BASE_URL, {
      transports: ["websocket"],
      query: { userId: user.id },
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });

    socketRef.current = socket;

    socket.on("device:statusChanged", () => {
      void queryClient.invalidateQueries({ queryKey: [API_ENDPOINTS.DEVICE.PAGINATION] });
    });

    socket.on("device:commandAck", (payload: DeviceCommandAckPayload) => {
      const commandName =
        (enumData.REMOTE_ACTION_CONFIG as Record<string, { name: string }>)[payload.commandType]
          ?.name || payload.commandType;

      if (payload.status === "ACKED") {
        if (payload.commandType === "SCREENSHOT") {
          void queryClient.invalidateQueries({ queryKey: [API_ENDPOINTS.DEVICE.PAGINATION] });
          void queryClient.invalidateQueries({ queryKey: [API_ENDPOINTS.DEVICE.SCREENSHOTS] });
        }
        void queryClient.invalidateQueries({ queryKey: [API_ENDPOINTS.DEVICE.COMMANDS] });
        showToast({
          type: "success",
          title: "Thành công",
          message: `${payload.deviceName}: đã ${commandName.toLowerCase()}`,
          timeout: 4000,
        });
      } else {
        showToast({
          type: "error",
          title: "Thất bại",
          message: `${payload.deviceName}: ${commandName.toLowerCase()} không thành công, ${payload.failedReason || "không rõ lý do"}`,
          timeout: 6000,
        });
      }
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [user?.id, queryClient, showToast]);

  return { socket: socketRef.current };
}
