import { createContext, useContext } from "react";

/**
 * Các vị trí mà bảng, bộ lọc và biểu mẫu trong trang có thể gắn nút vào.
 * `actions` nằm bên phải tiêu đề trang, `toolbarEnd` nằm cuối thanh bộ lọc.
 */
export interface PageSlots {
  actions: HTMLElement | null;
  toolbarEnd: HTMLElement | null;
  setToolbarEnd: (el: HTMLElement | null) => void;
}

export const PageSlotsContext = createContext<PageSlots | null>(null);
export const usePageSlots = () => useContext(PageSlotsContext);
