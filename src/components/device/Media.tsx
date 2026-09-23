import { formatFileSize } from "@/common/helpers";
import type { MediaDto } from "@/dto";
import { CheckCircle, Eye, Film, Music, Radio, Trash2 } from "lucide-react";
import { FileTypeBadge } from "../common/FileTypeBadge";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";

export function MediaThumbnail({
  media,
  className = "w-full h-40",
}: {
  media: MediaDto;
  className?: string;
}) {
  if (media.fileType === "IMAGE") {
    return (
      <img
        src={media.fileUrl}
        alt={media.name}
        loading="lazy"
        className={`object-cover ${className}`}
        onError={(e) => {
          (e.target as HTMLImageElement).src = "";
        }}
      />
    );
  }
  if (media.fileType === "VIDEO") {
    return (
      <div className={`flex items-center justify-center bg-slate-900 ${className}`}>
        <Film className="size-10 text-white" />
      </div>
    );
  }
  if (media.fileType === "AUDIO") {
    return (
      <div className={`flex items-center justify-center bg-cyan-50 ${className}`}>
        <Music className="size-10 text-cyan-600" />
      </div>
    );
  }
  if (media.fileType === "STREAM") {
    return (
      <div className={`flex items-center justify-center bg-purple-50 ${className}`}>
        <Radio className="size-10 text-purple-600" />
      </div>
    );
  }
  return (
    <div className={`flex items-center justify-center bg-amber-50 ${className}`}>
      <span className="text-amber-600 font-bold">HTML5</span>
    </div>
  );
}

export function MediaPreview({ media, className }: { media: MediaDto; className?: string }) {
  if (media.fileType === "IMAGE") {
    return (
      <img
        src={media.fileUrl}
        alt={media.name}
        className={`max-h-64 w-full object-contain mx-auto ${className}`}
      />
    );
  }
  if (media.fileType === "VIDEO") {
    return (
      <video
        src={media.fileUrl}
        controls
        muted
        className={`max-h-64 w-full mx-auto ${className}`}
      />
    );
  }
  if (media.fileType === "AUDIO") {
    return (
      <div className="p-4">
        <audio src={media.fileUrl} controls className="w-full" />
      </div>
    );
  }
  return (
    <div className={`p-8 text-center ${className}`}>
      <p className="text-muted-foreground mb-3">{media.fileType}</p>
      <Button variant="outline" size="sm" onClick={() => window.open(media.fileUrl, "_blank")}>
        Mở liên kết
      </Button>
    </div>
  );
}

export function MediaCard({
  media,
  onClick,
  onToggle,
}: {
  media: MediaDto;
  onClick: () => void;
  onToggle: () => void;
}) {
  return (
    <Card className="overflow-hidden group cursor-pointer hover:shadow-lg transition-all hover:scale-[1.02]">
      <div className="relative h-40" onClick={onClick}>
        <MediaThumbnail media={media} className="w-full h-full" />
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="text-white"
            onClick={(e) => {
              e.stopPropagation();
              onClick();
            }}
          >
            <Eye className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-white"
            onClick={(e) => {
              e.stopPropagation();
              onToggle();
            }}
          >
            {media.isDeleted ? <CheckCircle className="size-4" /> : <Trash2 className="size-4" />}
          </Button>
        </div>
      </div>
      <CardContent className="p-3">
        <p className="font-medium truncate text-sm" title={media.name}>
          {media.name}
        </p>
        <div className="flex items-center justify-between mt-2">
          <FileTypeBadge fileType={media.fileType} />
          <span className="text-xs text-muted-foreground">{formatFileSize(media.fileSize)}</span>
        </div>
      </CardContent>
    </Card>
  );
}
