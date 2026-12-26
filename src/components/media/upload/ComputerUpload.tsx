import { enumData, type MediaFileType } from "@/common/enums";
import { formatFileSize } from "@/common/helpers";
import { detectFileType, readMediaDuration } from "@/common/helpers/mediaHelper";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";
import type { CreateMediaDto } from "@/dto";
import { useCreateMedia } from "@/hooks/media";
import { useUploadFile } from "@/hooks/upload-file";
import { cn } from "@/lib/utils";
import { useToast } from "@/store/toastStore";
import { CircleCheck, CloudUpload, X } from "lucide-react";
import { type DragEvent, useEffect, useRef, useState } from "react";
import { MediaThumb } from "../MediaThumb";
import type { UploadSourceProps } from "./UploadMediaDialog";

interface UploadRow {
  key: string;
  name: string;
  size: number;
  fileType: MediaFileType;
  /** Địa chỉ tạm trong trình duyệt để xem trước */
  previewUrl: string;
  percent: number;
  error?: string;
  /** Có khi tệp đã nằm trên máy chủ */
  media?: CreateMediaDto;
}

const MAX_SIZE = enumData.maxSizeUpload;
const ACCEPT = "video/*,image/*,audio/*,.html,.htm,.zip";

const baseName = (fileName: string) => fileName.replace(/\.[^.]+$/, "");

export default function ComputerUpload({ onClose, onBusyChange }: UploadSourceProps) {
  const { showToast } = useToast();
  const { uploadFile } = useUploadFile();
  const { onCreateMedia } = useCreateMedia({ silent: true });
  const inputRef = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<UploadRow[]>([]);
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);

  const previewUrls = useRef<string[]>([]);
  useEffect(() => {
    const urls = previewUrls.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const ready = rows.flatMap((r) => (r.media ? [{ key: r.key, media: r.media }] : []));
  const uploading = rows.some((r) => !r.media && !r.error);

  const patch = (key: string, change: Partial<UploadRow>) =>
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...change } : r)));
  const remove = (key: string) => setRows((prev) => prev.filter((r) => r.key !== key));

  const upload = async (row: UploadRow, file: File) => {
    try {
      const [res, duration] = await Promise.all([
        uploadFile(file, "all", (percent) => patch(row.key, { percent })),
        readMediaDuration(file, row.fileType),
      ]);
      if (!res?.fileUrl) throw new Error("Không tải lên được");
      patch(row.key, {
        percent: 100,
        media: {
          name: baseName(file.name),
          fileUrl: res.fileUrl,
          fileType: row.fileType,
          fileSize: file.size,
          duration,
          checksum: res.checksum,
        },
      });
    } catch (error) {
      patch(row.key, { error: error instanceof Error ? error.message : "Không tải lên được" });
    }
  };

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    [...files].forEach((file) => {
      const previewUrl = URL.createObjectURL(file);
      previewUrls.current.push(previewUrl);
      const row: UploadRow = {
        key: crypto.randomUUID(),
        name: file.name,
        size: file.size,
        fileType: detectFileType(file, file.name),
        previewUrl,
        percent: 0,
        error: file.size > MAX_SIZE ? `Vượt quá ${formatFileSize(MAX_SIZE)}` : undefined,
      };
      setRows((prev) => [...prev, row]);
      if (!row.error) void upload(row, file);
    });
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (!saving) addFiles(e.dataTransfer.files);
  };

  const save = async () => {
    setSaving(true);
    onBusyChange(true);
    let saved = 0;
    for (const { key, media } of ready) {
      try {
        await onCreateMedia(media);
        saved += 1;
        remove(key);
      } catch {
        // Hook đã báo lỗi, dòng này được giữ lại để lưu tiếp
      }
    }
    setSaving(false);
    onBusyChange(false);
    if (saved) {
      showToast({ type: "success", title: `Đã lưu ${saved} tệp vào thư viện`, message: "" });
    }
    if (saved === rows.length) onClose();
  };

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            "flex flex-col items-center rounded-lg border border-dashed px-4 py-8 text-center",
            dragging ? "border-primary bg-brand-soft" : "border-line-strong bg-surface-2",
          )}
        >
          <CloudUpload className="size-6 text-muted-foreground" />
          <p className="mt-2 font-semibold">
            Kéo tệp vào đây hoặc{" "}
            <button
              type="button"
              className="text-brand-ink underline underline-offset-2"
              onClick={() => inputRef.current?.click()}
            >
              chọn từ máy
            </button>
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Video, hình ảnh, âm thanh, HTML5. Tối đa {formatFileSize(MAX_SIZE)} mỗi tệp.
          </p>
          <input
            ref={inputRef}
            type="file"
            multiple
            hidden
            accept={ACCEPT}
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </div>

        {rows.length > 0 && (
          <ul className="mt-3 divide-y divide-border">
            {rows.map((row) => (
              <UploadRowItem key={row.key} row={row} onRemove={() => remove(row.key)} />
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs text-muted-foreground">
          Tên hiển thị, loại và thời lượng được nhận diện tự động. Bạn có thể đổi tên sau khi lưu.
        </p>
      </div>
      <div className="flex justify-end gap-2 border-t border-border px-5 py-3">
        <Button variant="outline" disabled={saving} onClick={onClose}>
          Đóng
        </Button>
        <Button disabled={!ready.length || uploading || saving} onClick={() => void save()}>
          {saving && <Spinner />}
          {ready.length ? `Lưu ${ready.length} tệp vào thư viện` : "Lưu vào thư viện"}
        </Button>
      </div>
    </>
  );
}

function UploadRowItem({ row, onRemove }: { row: UploadRow; onRemove: () => void }) {
  const { error, media, percent } = row;
  // Tệp đã gửi hết nhưng máy chủ vẫn đang xử lý
  const status = media
    ? formatFileSize(row.size)
    : percent >= 100
      ? "Đang xử lý"
      : `${Math.round(percent)}%`;

  return (
    <li className="flex items-center gap-3 py-2.5">
      <MediaThumb
        media={{ fileUrl: row.previewUrl, fileType: row.fileType }}
        className="h-9 w-16 rounded-sm"
      />
      <div className="min-w-0 flex-1">
        <p className="mb-1.5 flex gap-3">
          <span className="min-w-0 flex-1 truncate font-medium">{row.name}</span>
          <span className={cn("shrink-0 text-xs", error ? "text-bad" : "text-muted-foreground")}>
            {error ?? status}
          </span>
        </p>
        <Progress
          value={error ? 100 : percent}
          aria-label={`Tiến độ tải ${row.name}`}
          className="h-1"
          indicatorClassName={error ? "bg-dot-bad" : media ? "bg-dot-ok" : undefined}
        />
      </div>
      {media && <CircleCheck className="size-4 shrink-0 text-ok" aria-label="Đã tải xong" />}
      <Button variant="ghost" size="icon-sm" aria-label={`Bỏ ${row.name}`} onClick={onRemove}>
        <X />
      </Button>
    </li>
  );
}
