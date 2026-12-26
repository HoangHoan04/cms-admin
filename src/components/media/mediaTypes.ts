import type { MediaFileType } from "@/common/enums";
import { Code, Film, Image, type LucideIcon, Music, Radio } from "lucide-react";

export const mediaTypes: Record<MediaFileType, { label: string; icon: LucideIcon }> = {
  VIDEO: { label: "Video", icon: Film },
  IMAGE: { label: "Hình ảnh", icon: Image },
  AUDIO: { label: "Âm thanh", icon: Music },
  HTML5: { label: "HTML5", icon: Code },
  STREAM: { label: "Stream", icon: Radio },
};

export const mediaTypeOptions = Object.entries(mediaTypes).map(([value, t]) => ({
  value,
  label: t.label,
}));
