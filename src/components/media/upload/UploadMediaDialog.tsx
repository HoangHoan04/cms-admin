import { Segmented } from "@/components/common/Segmented";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Link2, Upload, Video } from "lucide-react";
import { useState } from "react";
import ComputerUpload from "./ComputerUpload";
import LinkUpload from "./LinkUpload";
import YoutubeUpload from "./YoutubeUpload";

export interface UploadSourceProps {
  onClose: () => void;
  onBusyChange: (busy: boolean) => void;
}

const sources = {
  computer: { label: "Từ máy tính", icon: Upload, Form: ComputerUpload },
  youtube: { label: "Từ YouTube", icon: Video, Form: YoutubeUpload },
  link: { label: "Từ liên kết", icon: Link2, Form: LinkUpload },
};
type Source = keyof typeof sources;

const options = (Object.keys(sources) as Source[]).map((value) => {
  const { label, icon: Icon } = sources[value];
  return {
    value,
    label: (
      <>
        <Icon />
        {label}
      </>
    ),
  };
});

/** Thêm media vào thư viện từ tệp, YouTube hoặc một địa chỉ web */
export default function UploadMediaDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [source, setSource] = useState<Source>("computer");
  const [busy, setBusy] = useState(false);
  const { Form } = sources[source];

  return (
    <Sheet open={open} onOpenChange={(next) => !next && !busy && onClose()}>
      <SheetContent variant="modal" className="max-w-[600px]">
        <SheetHeader>
          <SheetTitle className="text-lg">Tải media lên</SheetTitle>
        </SheetHeader>
        <div className="px-5 pt-4">
          <Segmented
            label="Nguồn media"
            options={options}
            value={source}
            onChange={(next) => !busy && setSource(next)}
            className="flex w-full"
          />
        </div>
        <Form onClose={onClose} onBusyChange={setBusy} />
      </SheetContent>
    </Sheet>
  );
}
