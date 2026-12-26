import { Field } from "@/components/common/Field";
import { Segmented } from "@/components/common/Segmented";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useCreateMedia } from "@/hooks/media";
import { type FormEvent, useState } from "react";
import type { UploadSourceProps } from "./UploadMediaDialog";

type LinkType = "HTML5" | "STREAM";

const types: { value: LinkType; label: string }[] = [
  { value: "HTML5", label: "Trang web" },
  { value: "STREAM", label: "Luồng trực tiếp" },
];
const hints: Record<LinkType, string> = {
  HTML5: "Trang web phải cho phép nhúng vào trang khác.",
  STREAM: "Địa chỉ luồng phát, ví dụ đuôi .m3u8.",
};

const isWebUrl = (value: string) => /^https?:\/\/\S+$/i.test(value.trim());

export default function LinkUpload({ onClose }: UploadSourceProps) {
  const { onCreateMedia, isLoading } = useCreateMedia();
  const [type, setType] = useState<LinkType>("HTML5");
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (!name.trim() || !isWebUrl(url)) return;
    try {
      await onCreateMedia({ name: name.trim(), fileUrl: url.trim(), fileType: type, fileSize: 0 });
      onClose();
    } catch {
      // Hook đã báo lỗi, giữ nguyên biểu mẫu để thử lại
    }
  };

  return (
    <form onSubmit={(e) => void save(e)} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-4">
        <Field label="Loại nội dung">
          <Segmented
            label="Loại nội dung"
            options={types}
            value={type}
            onChange={setType}
            className="self-start"
          />
        </Field>
        <Field
          label="Địa chỉ"
          htmlFor="link-url"
          required
          hint={hints[type]}
          error={submitted && !isWebUrl(url) && "Địa chỉ phải bắt đầu bằng http:// hoặc https://"}
        >
          <Input
            id="link-url"
            type="url"
            value={url}
            placeholder="https://"
            onChange={(e) => setUrl(e.target.value)}
          />
        </Field>
        <Field
          label="Tên media"
          htmlFor="link-name"
          required
          error={submitted && !name.trim() && "Hãy nhập tên media"}
        >
          <Input id="link-name" value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
      </div>
      <div className="flex justify-end gap-2 border-t border-border px-5 py-3">
        <Button type="button" variant="outline" disabled={isLoading} onClick={onClose}>
          Đóng
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Spinner />}
          Lưu vào thư viện
        </Button>
      </div>
    </form>
  );
}
