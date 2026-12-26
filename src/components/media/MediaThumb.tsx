import { cn } from "@/lib/utils";
import { useState } from "react";
import { mediaTypes } from "./mediaTypes";

interface MediaSource {
  fileUrl?: string | null;
  fileType?: string | null;
  name?: string;
}

const CLOUDINARY = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/(?:image|video)\/upload\/)(.+)$/;

/** Ảnh thu nhỏ do Cloudinary tạo sẵn, nhẹ hơn nhiều so với tải tệp gốc */
const cloudinaryThumb = (url: string, fileType: string, width: number) => {
  const match = CLOUDINARY.exec(url);
  if (!match) return null;
  const [, base, rest] = match;
  return fileType === "VIDEO"
    ? `${base}so_1,w_${width},c_limit,q_auto/${rest.replace(/\.\w+$/, ".jpg")}`
    : `${base}w_${width},c_limit,q_auto,f_auto/${rest}`;
};

/** Hình đại diện của media: khung hình video, ảnh, hoặc biểu tượng loại tệp */
export function MediaThumb({
  media,
  width = 480,
  className,
  iconClassName,
}: {
  media?: MediaSource | null;
  /** Bề ngang lớn nhất cần hiện, tính bằng px */
  width?: number;
  className?: string;
  iconClassName?: string;
}) {
  const url = media?.fileUrl;
  const type = media?.fileType ?? "";
  const [failedUrl, setFailedUrl] = useState<string>();
  const onError = () => setFailedUrl(url ?? undefined);
  const box = cn("block shrink-0 bg-muted object-cover", className);

  if (url && url !== failedUrl && (type === "IMAGE" || type === "VIDEO")) {
    const thumb = cloudinaryThumb(url, type, width);
    if (type === "IMAGE" || thumb) {
      return <img src={thumb ?? url} alt="" loading="lazy" onError={onError} className={box} />;
    }
    return (
      <video
        src={`${url}#t=1`}
        preload="metadata"
        muted
        playsInline
        tabIndex={-1}
        onError={onError}
        className={cn(box, "pointer-events-none")}
      />
    );
  }

  const Icon = (mediaTypes[type as keyof typeof mediaTypes] ?? mediaTypes.IMAGE).icon;
  return (
    <span className={cn(box, "grid place-items-center text-muted-foreground")}>
      <Icon className={cn("size-4", iconClassName)} />
    </span>
  );
}

/** Ảnh nhỏ kèm tên, dùng trong ô của bảng */
export function MediaCell({ media, sub }: { media?: MediaSource | null; sub?: string }) {
  if (!media) return <span className="text-muted-foreground">Không còn media</span>;
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <MediaThumb media={media} width={120} className="h-7 w-12 rounded-sm" />
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-medium text-foreground">{media.name}</span>
        {sub && <span className="truncate text-xs text-muted-foreground">{sub}</span>}
      </span>
    </span>
  );
}

export function MediaTypeTag({ fileType, className }: { fileType: string; className?: string }) {
  const meta = mediaTypes[fileType as keyof typeof mediaTypes];
  const Icon = meta?.icon;
  return (
    <span
      className={cn(
        "inline-flex h-[22px] shrink-0 items-center gap-1.5 rounded-sm border border-border px-1.5 text-xs font-medium whitespace-nowrap text-ink-2",
        className,
      )}
    >
      {Icon && <Icon className="size-3.5" />}
      {meta?.label ?? fileType}
    </span>
  );
}

/** Xem hoặc nghe thử nội dung thật */
export function MediaPlayer({ media, className }: { media: MediaSource; className?: string }) {
  const url = media.fileUrl ?? "";
  if (media.fileType === "IMAGE") {
    return <img src={url} alt={media.name} className={cn("object-contain", className)} />;
  }
  if (media.fileType === "VIDEO") {
    return <video src={url} controls muted playsInline className={className} />;
  }
  if (media.fileType === "AUDIO") {
    return (
      <div className={cn("grid place-items-center p-6", className)}>
        <audio src={url} controls className="w-full max-w-md" />
      </div>
    );
  }
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3 p-6", className)}>
      <MediaTypeTag fileType={media.fileType ?? ""} className="bg-background" />
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="max-w-full truncate font-medium text-brand-ink hover:underline"
      >
        Mở liên kết trong thẻ mới
      </a>
    </div>
  );
}
