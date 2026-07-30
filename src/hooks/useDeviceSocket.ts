import { enumData } from "@/common/enums";
import { API_ROUTES } from "@/services";
import { useToast } from "@/store/toastStore";
import { useUser } from "@/store/authStore";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { API_ENDPOINTS } from "@/services";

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

/**
 * Hook ket noi WebSocket den backend va xu ly cac su kien thiet bi realtime:
 * - device:statusChanged -> invalidate query de refresh danh sach thiet bi
 * - device:commandAck -> hien thi toast ket qua lenh tu xa
 */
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
      console.log("[DeviceSocket] Ket noi thanh cong:", socket.id);
    });

    socket.on("disconnect", () => {
      console.log("[DeviceSocket] Mat ket noi");
    });

    // Lang nghe thay doi trang thai thiet bi
    socket.on("device:statusChanged", (payload: DeviceStatusChangedPayload) => {
      console.log("[DeviceSocket] device:statusChanged", payload);
      // Lam moi danh sach thiet bi trong React Query
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.DEVICE.PAGINATION],
      });
    });

    // Lang nghe ket qua lenh tu xa tu player
    socket.on("device:commandAck", (payload: DeviceCommandAckPayload) => {
      console.log("[DeviceSocket] device:commandAck", payload);

      const commandName =
        (enumData.REMOTE_ACTION_CONFIG as Record<string, { name: string }>)[
          payload.commandType
        ]?.name || payload.commandType;

      if (payload.status === "ACKED") {
        showToast({
          type: "success",
          title: "Lenh thanh cong",
          message: `[${payload.deviceName}] ${commandName} da duoc thuc thi thanh cong`,
          timeout: 4000,
        });
      } else {
        showToast({
          type: "error",
          title: "Lenh that bai",
          message: `[${payload.deviceName}] ${commandName} that bai: ${payload.failedReason || "Loi khong xac dinh"}`,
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
