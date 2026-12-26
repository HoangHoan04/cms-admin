import type { MediaFileType } from "@/common/enums";
import { formatClock, formatFileSize } from "@/common/helpers";
import { ActiveSwitch } from "@/components/common/ActiveSwitch";
import { Segmented } from "@/components/common/Segmented";
import BaseView from "@/components/layout/BaseView";
import FilterCustom, { type FilterField } from "@/components/layout/FilterCustom";
import TableCustom, { type RowAction, type TableColumn } from "@/components/layout/TableCustom";
import { MediaCell, MediaTypeTag } from "@/components/media/MediaThumb";
import { mediaTypes } from "@/components/media/mediaTypes";
import UploadMediaDialog from "@/components/media/upload/UploadMediaDialog";
import { Button } from "@/components/ui/button";
import { activeFilterField } from "@/config/status";
import type { FilterMediaDto, MediaDto } from "@/dto";
import { usePaginationMedia, useSelectBoxMedia, useToggleMediaStatus } from "@/hooks/media";
import { useTableList } from "@/hooks/table-list";
import { Eye, Images, LayoutGrid, List, Pencil, Power, PowerOff, Upload } from "lucide-react";
import { useState } from "react";
import MediaCard from "./MediaCard";
import MediaDetailPanel from "./MediaDetailPanel";
import RenameMediaDialog from "./RenameMediaDialog";

type ViewMode = "grid" | "table";
const VIEW_KEY = "media_view";

const viewOptions: { value: ViewMode; label: React.ReactNode; title: string }[] = [
  {
    value: "grid",
    title: "Xem dạng lưới",
    label: (
      <>
        <LayoutGrid />
        Lưới
      </>
    ),
  },
  {
    value: "table",
    title: "Xem dạng bảng",
    label: (
      <>
        <List />
        Bảng
      </>
    ),
  },
];

const OFF_MESSAGE = "Media bị ẩn khỏi thư viện khi ghép danh sách phát mới.";

export default function MediaManagerPage() {
  const list = useTableList<FilterMediaDto>({ isDeleted: false });
  const { data, total, isLoading, error, refetch } = usePaginationMedia(list.params);
  const { data: active = [] } = useSelectBoxMedia();
  const { onToggleStatus } = useToggleMediaStatus();
  const [view, setView] = useState<ViewMode>(() =>
    localStorage.getItem(VIEW_KEY) === "table" ? "table" : "grid",
  );
  const [uploading, setUploading] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<MediaDto | null>(null);

  const setActive = (row: MediaDto, on: boolean) => onToggleStatus({ id: row.id, isDeleted: !on });

  // Số đếm lấy từ danh sách media đang bật, nên chỉ đúng khi đang lọc như vậy
  const showCount = list.filter.isDeleted === false && !list.filter.name;
  const typeOptions = [
    { value: "", label: showCount ? `Tất cả ${active.length}` : "Tất cả" },
    ...(Object.keys(mediaTypes) as MediaFileType[]).map((type) => {
      const count = active.filter((m) => m.fileType === type).length;
      const { label } = mediaTypes[type];
      return { value: type, label: showCount ? `${label} ${count}` : label };
    }),
  ];

  const filterFields: FilterField[] = [
    activeFilterField,
    { key: "name", label: "Tên", type: "search", placeholder: "Tìm tên media" },
  ];

  const columns: TableColumn<MediaDto>[] = [
    { field: "name", header: "Tên media", width: 300, body: (row) => <MediaCell media={row} /> },
    {
      field: "fileType",
      header: "Loại",
      width: 120,
      body: (row) => <MediaTypeTag fileType={row.fileType} />,
    },
    {
      field: "fileSize",
      header: "Dung lượng",
      width: 110,
      body: (row) => (row.fileSize ? formatFileSize(row.fileSize) : "Trực tuyến"),
    },
    {
      field: "duration",
      header: "Thời lượng",
      width: 100,
      body: (row) => (row.duration ? formatClock(row.duration) : "Không có"),
    },
    { field: "createdAt", header: "Ngày tải lên", width: 110, type: "date" },
    {
      field: "isDeleted",
      header: "Hoạt động",
      width: 100,
      body: (row) => (
        <ActiveSwitch
          active={!row.isDeleted}
          name={`media ${row.name}`}
          offMessage={OFF_MESSAGE}
          onToggle={() => setActive(row, !!row.isDeleted)}
        />
      ),
    },
  ];

  const rowActions: RowAction<MediaDto>[] = [
    { key: "view", label: "Xem chi tiết", icon: Eye, onClick: (row) => setDetailId(row.id) },
    {
      key: "rename",
      label: "Đổi tên",
      icon: Pencil,
      visible: (row) => !row.isDeleted,
      onClick: setRenaming,
    },
    {
      key: "on",
      label: "Bật lại",
      icon: Power,
      visible: (row) => !!row.isDeleted,
      onClick: (row) => void setActive(row, true),
    },
    {
      key: "off",
      label: "Ngưng hoạt động",
      icon: PowerOff,
      destructive: true,
      visible: (row) => !row.isDeleted,
      onClick: (row) => void setActive(row, false),
    },
  ];

  const uploadButton = (
    <Button onClick={() => setUploading(true)}>
      <Upload />
      Tải lên
    </Button>
  );

  return (
    <BaseView actions={uploadButton}>
      <FilterCustom
        fields={filterFields}
        list={list}
        start={
          <Segmented
            label="Loại media"
            options={typeOptions}
            value={list.filter.fileType ?? ""}
            onChange={(type) => list.setFilter({ fileType: type || undefined })}
            className="max-w-full overflow-x-auto"
          />
        }
        end={
          <Segmented
            label="Kiểu xem"
            options={viewOptions}
            value={view}
            onChange={(next) => {
              setView(next);
              localStorage.setItem(VIEW_KEY, next);
            }}
          />
        }
      />
      <TableCustom
        key={view}
        id="media"
        unit="media"
        data={data}
        total={total}
        columns={columns}
        loading={isLoading}
        error={error}
        onRefresh={refetch}
        list={list}
        onRowClick={(row) => setDetailId(row.id)}
        isActiveRow={(row) => row.id === detailId}
        rowActions={rowActions}
        card={
          view === "grid"
            ? (row, menu) => (
                <MediaCard
                  media={row}
                  menu={menu}
                  selected={row.id === detailId}
                  onOpen={() => setDetailId(row.id)}
                />
              )
            : undefined
        }
        cardGridClassName="grid-cols-[repeat(auto-fill,minmax(200px,1fr))]"
        bulkActions={[
          {
            key: "off",
            label: "Ngưng hoạt động",
            icon: PowerOff,
            destructive: true,
            onClick: async (rows) => {
              for (const row of rows) if (!row.isDeleted) await setActive(row, false);
            },
          },
        ]}
        empty={{
          icon: Images,
          description: "Tải lên video, hình ảnh, âm thanh hoặc thêm liên kết để bắt đầu.",
          action: uploadButton,
        }}
      />

      <UploadMediaDialog open={uploading} onClose={() => setUploading(false)} />
      {detailId && (
        <MediaDetailPanel
          id={detailId}
          offMessage={OFF_MESSAGE}
          onClose={() => setDetailId(null)}
          onRename={setRenaming}
        />
      )}
      {renaming && <RenameMediaDialog media={renaming} onClose={() => setRenaming(null)} />}
    </BaseView>
  );
}
