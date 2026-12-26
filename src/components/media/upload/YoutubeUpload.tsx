import { Field } from "@/components/common/Field";
import { Segmented } from "@/components/common/Segmented";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import type { ImportYoutubeDto, YoutubeVideoInfoDto } from "@/dto";
import { useGetYoutubeInfo, useImportYoutube } from "@/hooks/media";
import { type FormEvent, useState } from "react";
import type { UploadSourceProps } from "./UploadMediaDialog";

const modes: { value: NonNullable<ImportYoutubeDto["mode"]>; label: string }[] = [
  { value: "video", label: "Video" },
  { value: "audio", label: "Chỉ âm thanh" },
];
const qualities: { value: NonNullable<ImportYoutubeDto["quality"]>; label: string }[] = [
  { value: "720p", label: "720p" },
  { value: "1080p", label: "1080p" },
];

export default function YoutubeUpload({ onClose, onBusyChange }: UploadSourceProps) {
  const { onGetYoutubeInfo, isLoading: checking } = useGetYoutubeInfo();
  const { onImportYoutube, isLoading: importing } = useImportYoutube();
  const [url, setUrl] = useState("");
  const [info, setInfo] = useState<YoutubeVideoInfoDto | null>(null);
  const [name, setName] = useState("");
  const [mode, setMode] = useState(modes[0].value);
  const [quality, setQuality] = useState(qualities[0].value);

  const check = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await onGetYoutubeInfo(url.trim());
      setInfo(data);
      setName(data.title);
    } catch {
      setInfo(null);
    }
  };

  const importVideo = async () => {
    if (!info) return;
    onBusyChange(true);
    try {
      await onImportYoutube({ youtubeUrl: info.youtubeUrl, name: name.trim(), mode, quality });
      onClose();
    } catch {
      // Hook đã báo lỗi, giữ nguyên biểu mẫu để thử lại
    } finally {
      onBusyChange(false);
    }
  };

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-4">
        <form onSubmit={(e) => void check(e)}>
          <Field
            label="Liên kết YouTube"
            htmlFor="youtube-url"
            required
            hint="Chỉ dùng video bạn có quyền phát ở nơi công cộng."
          >
            <div className="flex gap-2">
              <Input
                id="youtube-url"
                type="url"
                value={url}
                disabled={importing}
                placeholder="https://www.youtube.com/watch?v=…"
                onChange={(e) => {
                  setUrl(e.target.value);
                  setInfo(null);
                }}
              />
              <Button
                type="submit"
                variant="outline"
                disabled={!url.trim() || checking || importing}
              >
                {checking && <Spinner />}
                Kiểm tra
              </Button>
            </div>
          </Field>
        </form>

        {info && (
          <>
            <div className="flex items-center gap-3 rounded-lg border border-border p-2.5">
              {info.thumbnail && (
                <img src={info.thumbnail} alt="" className="h-14 w-24 rounded-sm object-cover" />
              )}
              <div className="min-w-0">
                <p className="truncate font-medium">{info.title}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {info.author}, {info.durationText}
                </p>
              </div>
            </div>
            <Field label="Tên media" htmlFor="youtube-name" required>
              <Input
                id="youtube-name"
                value={name}
                disabled={importing}
                onChange={(e) => setName(e.target.value)}
              />
            </Field>
            <div className="flex flex-wrap gap-6">
              <Field label="Tải về">
                <Segmented label="Tải về" options={modes} value={mode} onChange={setMode} />
              </Field>
              {mode === "video" && (
                <Field label="Chất lượng">
                  <Segmented
                    label="Chất lượng"
                    options={qualities}
                    value={quality}
                    onChange={setQuality}
                  />
                </Field>
              )}
            </div>
            {importing && (
              <p className="text-xs text-muted-foreground">
                Máy chủ đang tải video. Việc này có thể mất vài phút, bạn đừng đóng cửa sổ.
              </p>
            )}
          </>
        )}
      </div>
      <div className="flex justify-end gap-2 border-t border-border px-5 py-3">
        <Button variant="outline" disabled={importing} onClick={onClose}>
          Đóng
        </Button>
        <Button disabled={!info || !name.trim() || importing} onClick={() => void importVideo()}>
          {importing && <Spinner />}
          Tải về thư viện
        </Button>
      </div>
    </>
  );
}
