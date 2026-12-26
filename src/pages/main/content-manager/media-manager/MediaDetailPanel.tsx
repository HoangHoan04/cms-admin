import { formatClock, formatDateTime, formatFileSize } from "@/common/helpers";
import { ActiveSwitch } from "@/components/common/ActiveSwitch";
import { InfoList } from "@/components/common/InfoList";
import ActionLog from "@/components/layout/ActionLog";
import DetailPanel from "@/components/layout/DetailPanel";
import { MediaPlayer, MediaTypeTag } from "@/components/media/MediaThumb";
import { Button } from "@/components/ui/button";
import type { MediaDto } from "@/dto";
import { useMediaDetail, useToggleMediaStatus } from "@/hooks/media";
import { ExternalLink, Pencil } from "lucide-react";

export default function MediaDetailPanel({
  id,
  offMessage,
  onClose,
  onRename,
}: {
  id: string;
  offMessage: string;
  onClose: () => void;
  onRename: (media: MediaDto) => void;
}) {
  const { data: media, isLoading } = useMediaDetail(id);
  const { onToggleStatus } = useToggleMediaStatus();

  return (
    <DetailPanel
      open
      onClose={onClose}
      title={media?.name ?? "Media"}
      loading={isLoading}
      notFound={!media && "Không tìm thấy media này"}
      header={
        media && <MediaPlayer media={media} className="aspect-video w-full rounded-md bg-muted" />
      }
      tabs={[
        {
          key: "info",
          title: "Thông tin",
          content: media && (
            <InfoList
              items={[
                { label: "Loại", value: <MediaTypeTag fileType={media.fileType} /> },
                {
                  label: "Dung lượng",
                  value: media.fileSize ? formatFileSize(media.fileSize) : "Trực tuyến",
                },
                {
                  label: "Thời lượng",
                  value: media.duration ? formatClock(media.duration) : "Không có",
                },
                {
                  label: "Hoạt động",
                  value: (
                    <span className="flex items-center gap-2">
                      <ActiveSwitch
                        active={!media.isDeleted}
                        name={`media ${media.name}`}
                        offMessage={offMessage}
                        onToggle={() =>
                          onToggleStatus({ id: media.id, isDeleted: !media.isDeleted })
                        }
                      />
                      {media.isDeleted ? "Đã tắt" : "Đang bật"}
                    </span>
                  ),
                },
                {
                  label: "Ngày tải lên",
                  value: formatDateTime(media.createdAt, "DD/MM/YYYY HH:mm"),
                },
                {
                  label: "Đường dẫn",
                  value: (
                    <a
                      href={media.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex max-w-full items-center gap-1 text-brand-ink hover:underline"
                    >
                      <span className="truncate">{media.fileUrl}</span>
                      <ExternalLink className="size-3.5 shrink-0" />
                    </a>
                  ),
                },
                { label: "SHA-256", value: media.checksum, mono: true },
              ]}
            />
          ),
        },
        {
          key: "logs",
          title: "Lịch sử thao tác",
          content: <ActionLog functionType="MediaEntity" functionId={id} />,
        },
      ]}
      footer={
        media &&
        !media.isDeleted && (
          <Button variant="outline" onClick={() => onRename(media)}>
            <Pencil />
            Đổi tên
          </Button>
        )
      }
    />
  );
}
