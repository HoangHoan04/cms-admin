import { formatClock } from "@/common/helpers";
import { MediaThumb } from "@/components/media/MediaThumb";
import UploadMediaDialog from "@/components/media/upload/UploadMediaDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import type { MediaSelectDto } from "@/dto";
import { useSelectBoxMedia } from "@/hooks/media";
import { Search, Upload } from "lucide-react";
import { useState } from "react";

/** Thư viện media ở cạnh trái, bấm vào một tệp để thêm vào vùng đang chọn */
export default function MediaLibrary({
  adding,
  onPick,
}: {
  adding: boolean;
  onPick: (media: MediaSelectDto) => void;
}) {
  const { data = [], isLoading } = useSelectBoxMedia();
  const [keyword, setKeyword] = useState("");
  const [uploading, setUploading] = useState(false);
  const text = keyword.trim().toLowerCase();
  const shown = data.filter((m) => m.name.toLowerCase().includes(text));

  return (
    <aside className="flex w-full shrink-0 flex-col gap-3 border-border p-4 max-lg:max-h-80 max-lg:border-b lg:w-[270px] lg:border-r">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Thư viện media</h2>
        <Button variant="link" size="sm" className="px-0" onClick={() => setUploading(true)}>
          <Upload />
          Tải lên
        </Button>
      </div>
      <div className="relative shrink-0">
        <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          aria-label="Tìm media"
          placeholder="Tìm media"
          className="pl-8"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {isLoading ? (
          <Spinner className="mx-auto my-10 size-5 text-muted-foreground" />
        ) : shown.length ? (
          <div className="grid grid-cols-2 gap-2.5">
            {shown.map((media) => (
              <button
                key={media.id}
                type="button"
                disabled={adding}
                title={`Thêm ${media.name} vào vùng đang chọn`}
                onClick={() => onPick(media)}
                className="group min-w-0 text-left disabled:opacity-60"
              >
                <span className="relative block overflow-hidden rounded-md group-hover:ring-2 group-hover:ring-primary">
                  <MediaThumb media={media} width={240} className="aspect-video w-full" />
                  {!!media.duration && (
                    <span className="absolute right-1 bottom-1 rounded-sm bg-black/70 px-1 text-xs text-white tabular-nums">
                      {formatClock(media.duration)}
                    </span>
                  )}
                </span>
                <span className="mt-1 block truncate text-xs font-medium">{media.name}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="py-10 text-center text-muted-foreground">
            {text ? "Không có media nào khớp" : "Thư viện chưa có media"}
          </p>
        )}
      </div>
      {uploading && <UploadMediaDialog open onClose={() => setUploading(false)} />}
    </aside>
  );
}
