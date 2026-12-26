import type { ReactNode } from "react";
import { create } from "zustand";

export interface ConfirmOptions {
  title: string;
  message?: ReactNode;
  confirmText?: string;
  /** Nút xác nhận màu đỏ, dùng cho thao tác khó quay lại */
  destructive?: boolean;
  /** Hiện ô nhập lý do. Lý do được truyền vào `onConfirm`. */
  reason?: { label: string; placeholder?: string; required?: boolean };
  /** Hộp thoại chờ xong mới đóng. Nếu lỗi thì vẫn mở để thử lại. */
  onConfirm: (reason: string) => unknown;
}

interface ConfirmState {
  current: ConfirmOptions | null;
  open: boolean;
  ask: (options: ConfirmOptions) => void;
  close: () => void;
}

export const useConfirmStore = create<ConfirmState>((set) => ({
  current: null,
  open: false,
  ask: (options) => set({ current: options, open: true }),
  close: () => set({ open: false }),
}));

/** Mở hộp thoại xác nhận dùng chung */
export const useConfirm = () => useConfirmStore((s) => s.ask);
