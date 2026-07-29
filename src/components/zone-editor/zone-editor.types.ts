import type { OrientationType } from "@/common/enums";
import type { ZoneDto } from "@/dto/layout.dto";

export interface ZoneEditorProps {
  value: ZoneDto[];
  onChange: (zones: ZoneDto[]) => void;
  orientation?: OrientationType;
  layoutWidth?: number;
  layoutHeight?: number;
  screenWidth?: number;
  screenHeight?: number;
}

export interface DragState {
  type: "move" | "resize" | null;
  zoneId: string;
  startX: number;
  startY: number;
  initialZone: ZoneDto;
  direction?: ResizeDirection;
}

export type ResizeDirection = "nw" | "n" | "ne" | "w" | "e" | "sw" | "s" | "se";

export type DragDirection = ResizeDirection | "move";

export interface SnapGuide {
  orientation: "h" | "v";
  value: number;
}

export interface ViewportState {
  zoom: number;
  panX: number;
  panY: number;
}
