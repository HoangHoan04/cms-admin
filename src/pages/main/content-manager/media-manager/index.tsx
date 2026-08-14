import { DURATION_AUTO_TYPES, enumData, type MediaFileType } from "@/common/enums";
import { formatDuration, formatFileSize } from "@/common/helpers";
import { detectFileType, readMediaDuration } from "@/common/helpers/mediaHelper";
import { FileTypeBadge } from "@/components/common/FileTypeBadge";
import type { ActionConfirmRef } from "@/components/layout/ActionConfirm";
import { ActionConfirm } from "@/components/layout/ActionConfirm";
import BaseView from "@/components/layout/BaseView";
import FileUploadCustom, { type UploadFileDto } from "@/components/layout/FileUpload";
import type { FilterField } from "@/components/layout/FilterCustom";
import FilterCustom from "@/components/layout/FilterCustom";
import type { RowAction, TableColumn } from "@/components/layout/TableCustom";
import TableCustom from "@/components/layout/TableCustom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { StatusTag } from "@/components/ui/status-tag";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { PaginationDto } from "@/dto";
import type { FilterMediaDto, MediaDto } from "@/dto/media.dto";
import {
  useCreateMedia,
  usePaginationMedia,
  useToggleMediaStatus,
  useUpdateMedia,
} from "@/hooks/media";
import { useToast } from "@/store/toastStore";
import {
  CheckCircle,
  Copy,
  Eye,
  Film,
  Grid3X3,
  ImageIcon,
  LayoutList,
  Loader2,
  Music,
  Radio,
  Trash2,
} from "lucide-react";
import { useRef, useState } from "react";

export const initFilter: FilterMediaDto = {
  name: "",
  fileType: undefined,
  isDeleted: undefined,
};

export default function MediaManagerPage() {
  const { showToast } = useToast();
  const [filter, setFilter] = useState<FilterMediaDto>(initFilter);
  const [pagination, setPagination] = useState<PaginationDto<FilterMediaDto>>({
    skip: 0,
    take: 12,
    where: initFilter,
  });
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<MediaDto | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  const confirmRef = useRef<ActionConfirmRef>(null);
  const [confirmMedia, setConfirmMedia] = useState<MediaDto | null>(null);
  const [confirmAction, setConfirmAction] = useState<"activate" | "deactivate">("deactivate");

  const { data, isLoading, refetch, total } = usePaginationMedia(pagination);
  const { onCreateMedia, isLoading: isCreating } = useCreateMedia();
  const { onUpdateMedia, isLoading: isUpdating } = useUpdateMedia();
  const { onToggleStatus, isLoading: isToggling } = useToggleMediaStatus();

  const [form, setForm] = useState<Partial<MediaDto>>({});
  const [uploadedFile, setUploadedFile] = useState<UploadFileDto | null>(null);
  const [isDetectingDuration, setIsDetectingDuration] = useState(false);

  const handleSearch = (isReset?: boolean) => {
    setPagination((prev) => ({
      ...prev,
      skip: 0,
      where: isReset ? initFilter : { ...prev.where, ...filter },
    }));
    if (isReset) setFilter(initFilter);
  };

  const handleFiltersChange = (newFilters: Record<string, any>) => {
    setFilter(newFilters as FilterMediaDto);
  };

  const handlePageChange = (page: number, pageSize: number) => {
    setPagination((prev) => ({
      ...prev,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }));
  };

  const openAdd = () => {
    setForm({});
    setUploadedFile(null);
    setIsAddOpen(true);
  };

  const openDetail = (media: MediaDto) => {
    setSelectedMedia(media);
    setForm({ ...media });
    setIsEdit(false);
    setIsSheetOpen(true);
  };

  const openEdit = (media: MediaDto) => {
    setSelectedMedia(media);
    setForm({ ...media });
    setIsEdit(true);
    setIsSheetOpen(true);
  };

  const handleFileUploaded = async (file: UploadFileDto | UploadFileDto[] | null) => {
    const single = Array.isArray(file) ? file[0] : file;
    setUploadedFile(single || null);
    if (!single?.fileUrl) return;

    const fileName = single.fileName || single.fileUrl.split("/").pop() || "";
    const fileType = detectFileType(single.file, fileName);

    setForm((prev) => ({
      ...prev,
      fileUrl: single.fileUrl,
      name: prev.name || fileName,
      fileType,
      fileSize: single.file?.size || prev.fileSize,
      checksum: single.checksum || prev.checksum || "",
      duration: undefined,
    }));

    if (single.file && DURATION_AUTO_TYPES.includes(fileType)) {
      setIsDetectingDuration(true);
      const duration = await readMediaDuration(single.file, fileType);
      setIsDetectingDuration(false);
      if (duration !== undefined) {
        setForm((prev) => ({ ...prev, duration }));
      }
    }
  };

  const handleSave = async () => {
    if (!form.name || !form.fileUrl || !form.fileType) {
      showToast({
        type: "error",
        message: "Vui lòng nhập đầy đủ thông tin",
        title: "Lỗi",
        timeout: 3000,
      });
      return;
    }

    const payload = {
      name: form.name,
      fileUrl: form.fileUrl,
      fileType: form.fileType,
      fileSize: uploadedFile?.file?.size || form.fileSize || 0,
      duration: form.duration ? Number(form.duration) : undefined,
      checksum: form.checksum,
    };

    if (isEdit && selectedMedia) {
      await onUpdateMedia({ ...payload, id: selectedMedia.id });
    } else {
      await onCreateMedia(payload);
    }

    setIsAddOpen(false);
    setIsSheetOpen(false);
    await refetch();
  };

  const askToggle = (media: MediaDto) => {
    setConfirmMedia(media);
    setConfirmAction(media.isDeleted ? "activate" : "deactivate");
    confirmRef.current?.show();
  };

  const handleConfirm = async () => {
    if (!confirmMedia) return;
    await onToggleStatus({
      id: confirmMedia.id,
      isDeleted: confirmAction === "deactivate",
    });
    await refetch();
    setConfirmMedia(null);
  };

  const filterFields: FilterField[] = [
    {
      key: "name",
      label: "Tên media",
      type: "input",
      placeholder: "Nhập tên media",
      col: 6,
    },
    {
      key: "fileType",
      label: "Loại file",
      type: "select",
      placeholder: "Chọn loại file",
      options: Object.values(enumData.FILE_TYPE || {}).map((item) => ({
        label: item.name,
        value: item.value,
      })),
      col: 6,
    },
    {
      key: "isDeleted",
      label: "Trạng thái hoạt động",
      type: "select",
      placeholder: "Chọn trạng thái",
      options: Object.values(enumData.STATUS_FILTER || {}).map((item) => ({
        label: item.name,
        value: item.value,
      })),
      col: 6,
    },
  ];

  const columns: TableColumn<MediaDto>[] = [
    {
      field: "thumbnail",
      header: "",
      width: 70,
      body: (row) => <MediaThumbnail media={row} className="w-12 h-12" />,
    },
    { field: "name", header: "Tên media", width: 250, sortable: true },
    {
      field: "fileType",
      header: "Loại",
      width: 120,
      body: (row) => <FileTypeBadge fileType={row.fileType} />,
    },
    {
      field: "fileSize",
      header: "Dung lượng",
      width: 120,
      body: (row) => formatFileSize(row.fileSize),
    },
    {
      field: "duration",
      header: "Thời lượng",
      width: 100,
      body: (row) => formatDuration(row.duration),
    },
    {
      field: "isDeleted",
      header: "Hoạt động",
      width: 130,
      align: "center",
      body: (row) => (
        <StatusTag
          severity={row.isDeleted ? "danger" : "success"}
          value={
            row.isDeleted
              ? enumData.STATUS_FILTER.INACTIVE.name
              : enumData.STATUS_FILTER.ACTIVE.name
          }
        />
      ),
    },
  ];

  const rowActions: RowAction<MediaDto>[] = [
    {
      key: "view",
      icon: <Eye className="size-3.5" />,
      tooltip: "Xem chi tiết",
      severity: "info",
      onClick: openDetail,
    },
    {
      key: "edit",
      icon: <CheckCircle className="size-3.5" />,
      tooltip: "Sửa",
      severity: "warning",
      onClick: openEdit,
    },
    {
      key: "deactivate",
      icon: <Trash2 className="size-3.5" />,
      tooltip: "Ngưng hoạt động",
      severity: "danger",
      visible: (record) => !record.isDeleted,
      onClick: askToggle,
    },
    {
      key: "activate",
      icon: <CheckCircle className="size-3.5" />,
      tooltip: "Kích hoạt",
      severity: "success",
      visible: (record) => !!record.isDeleted,
      onClick: askToggle,
    },
  ];

  const confirmConfig = {
    deactivate: {
      title: "Xác nhận ngưng hoạt động",
      message: "Bạn có chắc chắn muốn ngưng hoạt động media này?",
      confirmText: "Ngưng hoạt động",
    },
    activate: {
      title: "Xác nhận kích hoạt",
      message: "Bạn có chắc chắn muốn kích hoạt media này?",
      confirmText: "Kích hoạt",
    },
  };

  const currentConfirm = confirmMedia ? confirmConfig[confirmAction] : null;
  const showDurationField = DURATION_AUTO_TYPES.includes((form.fileType || "") as MediaFileType);

  return (
    <BaseView>
      <FilterCustom
        fields={filterFields}
        filters={filter}
        onFiltersChange={handleFiltersChange}
        onSearch={() => handleSearch(false)}
        onClear={() => handleSearch(true)}
      />

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Button onClick={openAdd}>
            <ImageIcon className="mr-2 size-4" />
            Thêm Media
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as any)}>
            <TabsList>
              <TabsTrigger value="grid">
                <Grid3X3 className="size-4 mr-1" />
                Grid
              </TabsTrigger>
              <TabsTrigger value="table">
                <LayoutList className="size-4 mr-1" />
                Table
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Làm mới
          </Button>
        </div>
      </div>

      {viewMode === "grid" ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {(data || []).map((media) => (
              <MediaCard
                key={media.id}
                media={media}
                onClick={() => openDetail(media)}
                onToggle={() => askToggle(media)}
              />
            ))}
          </div>
          <div className="flex items-center justify-end gap-2 text-sm text-muted-foreground">
            <span>
              {total || 0} mục · trang {Math.floor(pagination.skip / pagination.take) + 1}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.skip <= 0}
              onClick={() =>
                handlePageChange(
                  Math.max(1, Math.floor(pagination.skip / pagination.take)),
                  pagination.take,
                )
              }
            >
              Trước
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.skip + pagination.take >= (total || 0)}
              onClick={() =>
                handlePageChange(
                  Math.floor(pagination.skip / pagination.take) + 2,
                  pagination.take,
                )
              }
            >
              Sau
            </Button>
          </div>
        </div>
      ) : (
        <TableCustom<MediaDto>
          data={data || []}
          columns={columns}
          rowActions={rowActions}
          loading={isLoading || isToggling}
          emptyText="Không tìm thấy tập tin nào"
          pagination={{
            current: Math.floor(pagination.skip / pagination.take) + 1,
            pageSize: pagination.take,
            total: total || 0,
            showTotal: true,
          }}
          onPageChange={handlePageChange}
        />
      )}

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Thêm tệp Media mới</DialogTitle>
            <DialogDescription>
              Upload file từ máy tính hoặc nhập thông tin thủ công
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <FileUploadCustom type="all" mode="single" onFileUploaded={handleFileUploaded} />
            <Separator />
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2 col-span-2">
                <Label htmlFor="media-name">Tên hiển thị</Label>
                <Input
                  id="media-name"
                  value={form.name || ""}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="media-type">Loại file</Label>
                <Input id="media-type" value={form.fileType || ""} disabled className="bg-muted" />
              </div>
              {showDurationField && (
                <div className="grid gap-2">
                  <Label htmlFor="media-duration" className="flex items-center gap-1.5">
                    Thời lượng
                    <Badge variant="secondary" className="text-[10px] font-normal px-1.5 py-0">
                      Tự động
                    </Badge>
                  </Label>
                  <div className="relative">
                    <Input
                      id="media-duration"
                      value={
                        isDetectingDuration
                          ? "Đang phát hiện..."
                          : form.duration
                            ? formatDuration(form.duration)
                            : "-"
                      }
                      disabled
                      className="bg-muted pr-8"
                    />
                    {isDetectingDuration && (
                      <Loader2 className="absolute right-2.5 top-1/2 -translate-y-1/2 size-3.5 animate-spin text-muted-foreground" />
                    )}
                  </div>
                </div>
              )}
              <div className="grid gap-2 col-span-2">
                <Label htmlFor="media-checksum">SHA-256 (tuỳ chọn)</Label>
                <Input
                  id="media-checksum"
                  value={form.checksum || ""}
                  onChange={(e) => setForm((prev) => ({ ...prev, checksum: e.target.value }))}
                  placeholder="SHA-256"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddOpen(false)}>
              Hủy
            </Button>
            <Button onClick={handleSave} disabled={isCreating || isUpdating}>
              {isCreating ? "Đang lưu..." : "Lưu Media"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent side="right" className="sm:max-w-md w-full overflow-y-auto p-0">
          <SheetHeader className="px-6 py-5 border-b bg-muted/30">
            <SheetTitle className="text-lg">{isEdit ? "Sửa Media" : "Chi tiết Media"}</SheetTitle>
            <SheetDescription className="truncate">{selectedMedia?.name}</SheetDescription>
          </SheetHeader>

          <div className="px-6 py-6 space-y-6">
            {selectedMedia && (
              <div className="rounded-lg border bg-muted/20 overflow-hidden">
                <MediaPreview media={selectedMedia} className="rounded-none" />
              </div>
            )}

            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-foreground/80">Thông tin chung</h4>
              <div className="grid gap-2">
                <Label>Tên media</Label>
                <Input
                  value={form.name || ""}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  disabled={!isEdit}
                  className={!isEdit ? "bg-muted" : ""}
                />
              </div>

              <div className="grid gap-2">
                <Label>URL</Label>
                <div className="flex gap-2">
                  <Input value={form.fileUrl || ""} disabled className="flex-1 bg-muted text-xs" />
                  <Button
                    variant="outline"
                    size="icon"
                    className="shrink-0"
                    onClick={() => {
                      navigator.clipboard.writeText(form.fileUrl || "");
                      showToast({
                        type: "success",
                        message: "Đã sao chép URL",
                        title: "Thành công",
                        timeout: 2000,
                      });
                    }}
                  >
                    <Copy className="size-4" />
                  </Button>
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-foreground/80">Thông tin kỹ thuật</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-1.5">
                  <Label className="text-xs text-muted-foreground">Loại file</Label>
                  <FileTypeBadge fileType={form.fileType || ""} />
                </div>
                <div className="grid gap-1.5">
                  <Label className="text-xs text-muted-foreground">Dung lượng</Label>
                  <span className="text-sm font-medium">{formatFileSize(form.fileSize)}</span>
                </div>
                {DURATION_AUTO_TYPES.includes((form.fileType || "") as MediaFileType) && (
                  <div className="grid gap-1.5 col-span-2">
                    <Label className="text-xs text-muted-foreground">Thời lượng</Label>
                    <span className="text-sm font-medium">{formatDuration(form.duration)}</span>
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Loại file, dung lượng và thời lượng được lấy tự động từ tệp gốc, không thể chỉnh sửa
                thủ công.
              </p>
            </div>

            <Separator />

            <div className="grid gap-2">
              <Label>SHA-256 (tuỳ chọn)</Label>
              <Input
                value={form.checksum || ""}
                onChange={(e) => setForm((prev) => ({ ...prev, checksum: e.target.value }))}
                disabled={!isEdit}
                className={!isEdit ? "bg-muted text-xs" : "text-xs"}
              />
            </div>
          </div>

          <SheetFooter className="flex flex-col gap-2 sm:flex-row px-6 py-4 border-t bg-background sticky bottom-0">
            <Button variant="outline" onClick={() => setIsSheetOpen(false)} className="sm:flex-1">
              Đóng
            </Button>
            {isEdit ? (
              <Button onClick={handleSave} disabled={isUpdating} className="sm:flex-1">
                {isUpdating ? "Đang lưu..." : "Lưu"}
              </Button>
            ) : (
              <Button onClick={() => setIsEdit(true)} className="sm:flex-1">
                Sửa
              </Button>
            )}
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <ActionConfirm
        ref={confirmRef}
        title={currentConfirm?.title || "Xác nhận"}
        message={currentConfirm?.message || ""}
        confirmText={currentConfirm?.confirmText || "Xác nhận"}
        cancelText="Hủy"
        variant={confirmAction === "deactivate" ? "destructive" : "default"}
        onConfirm={handleConfirm}
      />
    </BaseView>
  );
}

function MediaThumbnail({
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

function MediaPreview({ media, className }: { media: MediaDto; className?: string }) {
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

function MediaCard({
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
