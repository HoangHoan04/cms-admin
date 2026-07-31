import { enumData } from "@/common/enums";
import { API_ENDPOINTS, API_ROUTES } from "@/services";
import { useUser } from "@/store/authStore";
import { useToast } from "@/store/toastStore";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";

interface DeviceStatusChangedPayload {
  deviceId: string;
  deviceName: string;
  status: string;
}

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

    socket.on("connect", () => {
      console.log("Kết nối socket thành công");
    });

    socket.on("disconnect", () => {
      console.log("Mất kết nối socket");
    });

    socket.on("device:statusChanged", (payload: DeviceStatusChangedPayload) => {
      console.log("Thay đổi trạng thái", payload);
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.DEVICE.PAGINATION],
      });
    });

    socket.on("device:commandAck", (payload: DeviceCommandAckPayload) => {
      console.log("Ack lệnh", payload);

      const commandName =
        (enumData.REMOTE_ACTION_CONFIG as Record<string, { name: string }>)[payload.commandType]
          ?.name || payload.commandType;

      if (payload.status === "ACKED") {
        showToast({
          type: "success",
          title: "Thành công",
          message: `[${payload.deviceName}] ${commandName} đã được thực hiện thành công`,
          timeout: 4000,
        });
      } else {
        showToast({
          type: "error",
          title: "Thất bại",
          message: `[${payload.deviceName}] ${commandName} thất bại: ${payload.failedReason || " lỗi không xác định"}`,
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
