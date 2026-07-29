import type { MediaFileType } from "@/common/enums";
import { Badge } from "@/components/ui/badge";
import { Code, Film, ImageIcon, Music, Radio } from "lucide-react";

interface FileTypeBadgeProps {
  fileType: MediaFileType | string;
  className?: string;
}

export function FileTypeBadge({ fileType, className }: FileTypeBadgeProps) {
  const config: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
    VIDEO: {
      label: "Video",
      icon: <Film className="size-3" />,
      color: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    },
    IMAGE: {
      label: "Hình ảnh",
      icon: <ImageIcon className="size-3" />,
      color: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
    },
    AUDIO: {
      label: "Audio",
      icon: <Music className="size-3" />,
      color: "bg-cyan-500/10 text-cyan-600 border-cyan-500/20",
    },
    HTML5: {
      label: "HTML5",
      icon: <Code className="size-3" />,
      color: "bg-amber-500/10 text-amber-600 border-amber-500/20",
    },
    STREAM: {
      label: "Stream",
      icon: <Radio className="size-3" />,
      color: "bg-purple-500/10 text-purple-600 border-purple-500/20",
    },
  };

  const c = config[fileType] || {
    label: fileType,
    icon: null,
    color: "bg-muted text-muted-foreground border-border",
  };

  return (
    <Badge variant="outline" className={`gap-1 ${c.color} ${className}`}>
      {c.icon}
      {c.label}
    </Badge>
  );
}
