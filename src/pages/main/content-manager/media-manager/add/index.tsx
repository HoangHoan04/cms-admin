import { DURATION_AUTO_TYPES, enumData } from "@/common/enums";
import { formatFileSize } from "@/common/helpers";
import { detectFileType, readMediaDuration } from "@/common/helpers/mediaHelper";
import FileUploadCustom from "@/components/layout/FileUpload";
import { FormCustom, type FormField, type FormRef } from "@/components/layout/FormCustom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { CreateMediaDto, MediaDto, YoutubeVideoInfoDto } from "@/dto/media.dto";
import { useCreateMedia, useGetYoutubeInfo, useImportYoutube } from "@/hooks/media";
import { useToast } from "@/store/toastStore";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Film,
  Loader2,
  Music,
  RotateCcw,
  Search,
  Upload,
  User,
  Video,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";

export default function AddMediaSheet({
  open,
  onClose,
  onSuccess,
  initData,
  isEdit = false,
  isLoadingUpdate = false,
  handleUpdate,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  initData?: MediaDto;
  isEdit?: boolean;
  isLoadingUpdate?: boolean;
  handleUpdate?: (values: MediaDto) => Promise<void>;
}) {
  const { showToast } = useToast();
  const { onCreateMedia, isLoading: isLoadingCreate } = useCreateMedia();
  const { onGetYoutubeInfo, isLoading: isLoadingYtInfo } = useGetYoutubeInfo();
  const { onImportYoutube, isLoading: isImportingYoutube } = useImportYoutube();

  const [activeTab, setActiveTab] = useState<"upload" | "youtube">("upload");
  const formRef = useRef<FormRef>(null);

  // YouTube states
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [youtubeInfo, setYoutubeInfo] = useState<YoutubeVideoInfoDto | null>(null);
  const [youtubeMode, setYoutubeMode] = useState<"video" | "audio">("video");
  const [youtubeQuality, setYoutubeQuality] = useState<"720p" | "1080p">("720p");
  const [youtubeTitle, setYoutubeTitle] = useState("");

  const resetYoutubeState = () => {
    setYoutubeUrl("");
    setYoutubeInfo(null);
    setYoutubeMode("video");
    setYoutubeQuality("720p");
    setYoutubeTitle("");
  };

  const handleClose = () => {
    resetYoutubeState();
    onClose();
  };

  const formFields = useMemo(
    (): FormField[] => [
      {
        name: "fileUrl",
        label: "Tải lên tệp Media",
        type: "custom",
        required: !isEdit,
        col: 24,
        render: ({ value, onChange }) => (
          <FileUploadCustom
            type="all"
            mode="single"
            initValue={value}
            onFileUploaded={async (uploaded) => {
              const single = Array.isArray(uploaded) ? uploaded[0] : uploaded;
              if (!single?.fileUrl) {
                onChange("");
                return;
              }
              onChange(single.fileUrl);

              const fileName = single.fileName || single.fileUrl.split("/").pop() || "";
              const fileType = detectFileType(single.file, fileName);
              const fileSize = single.file?.size || 0;
              const checksum = single.checksum || "";

              const current = formRef.current?.getFieldsValue() || {};
              let duration: number | undefined = undefined;
              if (single.file && DURATION_AUTO_TYPES.includes(fileType)) {
                try {
                  duration = await readMediaDuration(single.file, fileType);
                } catch (e) {
                  console.error("Lỗi khi đọc thời lượng media:", e);
                }
              }

              formRef.current?.setFieldsValue({
                ...current,
                fileUrl: single.fileUrl,
                name: current.name || fileName,
                fileType,
                fileSize,
                checksum: checksum || current.checksum || "",
                duration: duration !== undefined ? duration : current.duration,
              });
            }}
          />
        ),
      },
      {
        name: "name",
        label: "Tên hiển thị",
        type: "input",
        required: true,
        placeholder: "Nhập tên hiển thị",
        maxLength: 255,
        col: 24,
      },
      {
        name: "fileType",
        label: "Loại file",
        type: "select",
        required: true,
        placeholder: "Chọn hoặc tự động nhận diện từ file tải lên",
        disabled: isEdit,
        options: Object.values(enumData.FILE_TYPE || {}).map((item) => ({
          id: item.value,
          name: item.name,
          value: item.value,
        })),
        col: 12,
      },
      {
        name: "fileSize",
        label: "Dung lượng",
        type: "custom",
        col: 12,
        render: ({ value }) => (
          <div className="h-10 px-3 rounded-md border border-input bg-muted flex items-center text-sm text-foreground">
            {value ? formatFileSize(Number(value)) : "Chưa có"}
          </div>
        ),
      },
      {
        name: "duration",
        label: "Thời lượng (giây)",
        type: "number",
        placeholder: "Tự động nhận diện cho Audio/Video",
        disabled: isEdit,
        col: 12,
      },
      {
        name: "checksum",
        label: "Mã SHA-256 (tùy chọn)",
        type: "input",
        placeholder: "Nhập mã SHA-256",
        maxLength: 255,
        col: 12,
      },
    ],
    [isEdit],
  );

  const handleSubmit = async (values: any) => {
    const payload: CreateMediaDto = {
      name: values.name,
      fileUrl: values.fileUrl,
      fileType: values.fileType,
      fileSize: Number(values.fileSize) || 0,
      duration: values.duration ? Number(values.duration) : undefined,
      checksum: values.checksum || undefined,
    };

    if (isEdit && handleUpdate) {
      await handleUpdate(payload as MediaDto);
    } else {
      await onCreateMedia(payload);
    }
    onSuccess?.();
    handleClose();
  };

  // YouTube Fetch Info Handler
  const handleFetchYoutubeInfo = async () => {
    if (!youtubeUrl.trim()) {
      showToast({
        type: "error",
        message: "Vui lòng nhập đường dẫn liên kết YouTube",
        title: "Lỗi",
        timeout: 3000,
      });
      return;
    }

    try {
      const res = await onGetYoutubeInfo(youtubeUrl.trim());
      if (res?.data) {
        setYoutubeInfo(res.data);
        setYoutubeTitle(res.data.title);
      }
    } catch {
      // Toast already handled by hook
    }
  };

  // YouTube Import Handler
  const handleImportYoutube = async () => {
    if (!youtubeUrl.trim()) {
      showToast({
        type: "error",
        message: "Vui lòng nhập đường dẫn liên kết YouTube",
        title: "Lỗi",
        timeout: 3000,
      });
      return;
    }

    try {
      await onImportYoutube({
        youtubeUrl: youtubeUrl.trim(),
        mode: youtubeMode,
        quality: youtubeMode === "video" ? youtubeQuality : undefined,
        name: youtubeTitle.trim() || youtubeInfo?.title || undefined,
      });
      onSuccess?.();
      handleClose();
    } catch {
      // Toast already handled by hook
    }
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(v) => {
        if (!v) handleClose();
      }}
    >
      <SheetContent
        side="right"
        className="w-full sm:min-w-4xl p-0 flex flex-col h-full overflow-hidden"
      >
        <SheetHeader className="p-6 border-b border-border shrink-0">
          <SheetTitle className="text-lg font-bold">
            {isEdit ? "Chỉnh sửa tệp Media" : "Tạo mới tệp Media"}
          </SheetTitle>
        </SheetHeader>

        {/* Tab switcher when creating new media */}
        {!isEdit && (
          <div className="px-6 pt-4 border-b border-border bg-muted/20">
            <Tabs
              value={activeTab}
              onValueChange={(val) => setActiveTab(val as "upload" | "youtube")}
            >
              <TabsList className="grid w-full max-w-md grid-cols-2">
                <TabsTrigger value="upload" className="flex items-center gap-2">
                  <Upload className="size-4" />
                  Tải lên từ máy tính
                </TabsTrigger>
                <TabsTrigger value="youtube" className="flex items-center gap-2">
                  <Film className="size-4 text-red-500" />
                  Tải từ YouTube
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === "upload" || isEdit ? (
            <FormCustom
              ref={formRef}
              fields={formFields}
              initialValues={initData}
              loading={isLoadingUpdate || isLoadingCreate}
              onSubmit={handleSubmit}
              onCancel={handleClose}
              submitText="Lưu"
              cancelText="Hủy"
              gap="20px"
            />
          ) : (
            /* YouTube Downloader View */
            <div className="space-y-6 max-w-3xl">
              {/* URL Input Box */}
              <div className="space-y-3">
                <Label htmlFor="youtube-url" className="text-sm font-semibold flex items-center gap-1.5">
                  <span className="text-red-600 font-bold">YouTube</span> URL liên kết video
                  <span className="text-destructive">*</span>
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="youtube-url"
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleFetchYoutubeInfo();
                      }
                    }}
                    placeholder="Dán link video: https://www.youtube.com/watch?v=... hoặc https://youtu.be/..."
                    disabled={isLoadingYtInfo || isImportingYoutube}
                    className="flex-1"
                  />
                  <Button
                    onClick={handleFetchYoutubeInfo}
                    disabled={isLoadingYtInfo || isImportingYoutube || !youtubeUrl.trim()}
                  >
                    {isLoadingYtInfo ? (
                      <>
                        <Loader2 className="mr-2 size-4 animate-spin" />
                        Đang lấy...
                      </>
                    ) : (
                      <>
                        <Search className="mr-2 size-4" />
                        Lấy thông tin
                      </>
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Hỗ trợ định dạng liên kết chuẩn của YouTube: watch URL, youtu.be, Shorts, hoặc video đơn.
                </p>
              </div>

              {/* YouTube Video Metadata Preview Card */}
              {youtubeInfo && (
                <Card className="border border-border/80 bg-muted/10 overflow-hidden shadow-xs">
                  <CardContent className="p-4 sm:p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4 items-start">
                      {youtubeInfo.thumbnail && (
                        <div className="relative w-full sm:w-48 h-28 rounded-md overflow-hidden bg-black/80 shrink-0 border border-border/60">
                          <img
                            src={youtubeInfo.thumbnail}
                            alt={youtubeInfo.title}
                            className="w-full h-full object-cover"
                          />
                          <Badge
                            variant="secondary"
                            className="absolute bottom-1.5 right-1.5 bg-black/80 text-white border-none text-[11px] px-1.5 py-0.5"
                          >
                            <Clock className="size-3 mr-1 inline" />
                            {youtubeInfo.durationText}
                          </Badge>
                        </div>
                      )}

                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs font-semibold text-red-600 border-red-200 bg-red-50 dark:bg-red-950/40">
                            YouTube Video
                          </Badge>
                          <a
                            href={youtubeInfo.youtubeUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
                          >
                            Xem trên YouTube
                            <ExternalLink className="size-3" />
                          </a>
                        </div>
                        <h4 className="font-semibold text-base line-clamp-2 leading-snug">
                          {youtubeInfo.title}
                        </h4>
                        <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                          <User className="size-3.5" />
                          {youtubeInfo.author}
                        </p>
                      </div>
                    </div>

                    <Separator />

                    {/* Options Form */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="custom-yt-name" className="text-sm font-medium">
                          Tên hiển thị trong CMS
                        </Label>
                        <Input
                          id="custom-yt-name"
                          value={youtubeTitle}
                          onChange={(e) => setYoutubeTitle(e.target.value)}
                          placeholder="Nhập tên hiển thị tùy chỉnh"
                          disabled={isImportingYoutube}
                        />
                      </div>

                      <div className="space-y-2 md:col-span-2">
                        <Label className="text-sm font-medium">Chọn định dạng lưu vào Media</Label>
                        <RadioGroup
                          value={youtubeMode}
                          onValueChange={(val) => setYoutubeMode(val as "video" | "audio")}
                          className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1"
                        >
                          <div
                            onClick={() => !isImportingYoutube && setYoutubeMode("video")}
                            className={`flex items-center space-x-3 rounded-lg border p-3.5 cursor-pointer transition-all ${
                              youtubeMode === "video"
                                ? "border-primary bg-primary/5 shadow-xs"
                                : "border-border hover:bg-muted/40"
                            }`}
                          >
                            <RadioGroupItem value="video" id="mode-video" disabled={isImportingYoutube} />
                            <Label htmlFor="mode-video" className="cursor-pointer flex-1 space-y-0.5">
                              <div className="flex items-center gap-1.5 font-semibold text-sm">
                                <Video className="size-4 text-primary" />
                                Video MP4
                              </div>
                              <p className="text-xs text-muted-foreground">
                                Tải hình ảnh + âm thanh chất lượng tốt nhất
                              </p>
                            </Label>
                          </div>

                          <div
                            onClick={() => !isImportingYoutube && setYoutubeMode("audio")}
                            className={`flex items-center space-x-3 rounded-lg border p-3.5 cursor-pointer transition-all ${
                              youtubeMode === "audio"
                                ? "border-primary bg-primary/5 shadow-xs"
                                : "border-border hover:bg-muted/40"
                            }`}
                          >
                            <RadioGroupItem value="audio" id="mode-audio" disabled={isImportingYoutube} />
                            <Label htmlFor="mode-audio" className="cursor-pointer flex-1 space-y-0.5">
                              <div className="flex items-center gap-1.5 font-semibold text-sm">
                                <Music className="size-4 text-cyan-600" />
                                Audio MP3/M4A
                              </div>
                              <p className="text-xs text-muted-foreground">
                                Chỉ trích xuất âm thanh làm nhạc nền hoặc phát thanh
                              </p>
                            </Label>
                          </div>
                        </RadioGroup>
                      </div>

                      {youtubeMode === "video" && (
                        <div className="space-y-2 md:col-span-2 pt-1">
                          <Label className="text-sm font-medium">Chất lượng tải về</Label>
                          <RadioGroup
                            value={youtubeQuality}
                            onValueChange={(val) => setYoutubeQuality(val as "720p" | "1080p")}
                            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                          >
                            <div
                              onClick={() => !isImportingYoutube && setYoutubeQuality("720p")}
                              className={`flex items-center space-x-3 rounded-lg border p-3 cursor-pointer transition-all ${
                                youtubeQuality === "720p"
                                  ? "border-primary bg-primary/5 shadow-xs"
                                  : "border-border hover:bg-muted/40"
                              }`}
                            >
                              <RadioGroupItem value="720p" id="quality-720p" disabled={isImportingYoutube} />
                              <Label htmlFor="quality-720p" className="cursor-pointer flex-1 space-y-0.5">
                                <div className="flex items-center gap-1.5 font-medium text-sm">
                                  <span>720p HD</span>
                                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-green-500/10 text-green-700 dark:text-green-400 border-none">
                                    Nhanh & Mượt nhất
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  Tối ưu tốc độ tải và phát mượt trên mọi thiết bị
                                </p>
                              </Label>
                            </div>

                            <div
                              onClick={() => !isImportingYoutube && setYoutubeQuality("1080p")}
                              className={`flex items-center space-x-3 rounded-lg border p-3 cursor-pointer transition-all ${
                                youtubeQuality === "1080p"
                                  ? "border-primary bg-primary/5 shadow-xs"
                                  : "border-border hover:bg-muted/40"
                              }`}
                            >
                              <RadioGroupItem value="1080p" id="quality-1080p" disabled={isImportingYoutube} />
                              <Label htmlFor="quality-1080p" className="cursor-pointer flex-1 space-y-0.5">
                                <div className="flex items-center gap-1.5 font-medium text-sm">
                                  <span>1080p Full HD</span>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  Độ nét cao nhất, dung lượng tệp lớn hơn
                                </p>
                              </Label>
                            </div>
                          </RadioGroup>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Progress message while downloading and uploading */}
              {isImportingYoutube && (
                <div className="p-4 rounded-lg border border-primary/20 bg-primary/5 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-primary">
                    <Loader2 className="size-4 animate-spin shrink-0" />
                    Đang xử lý tải video từ YouTube và lưu trữ lên máy chủ...
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Hệ thống đang tải video chất lượng cao từ YouTube, tối ưu hóa tệp và lưu vào Cloudinary. Quá trình này có thể mất từ 10 - 30 giây tùy thời lượng video.
                  </p>
                </div>
              )}

              {/* Action Buttons for YouTube */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                {youtubeInfo && (
                  <Button
                    variant="ghost"
                    onClick={resetYoutubeState}
                    disabled={isImportingYoutube}
                    className="text-muted-foreground"
                  >
                    <RotateCcw className="mr-1.5 size-4" />
                    Nhập link khác
                  </Button>
                )}
                <Button variant="outline" onClick={handleClose} disabled={isImportingYoutube}>
                  Hủy
                </Button>
                <Button
                  onClick={youtubeInfo ? handleImportYoutube : handleFetchYoutubeInfo}
                  disabled={isLoadingYtInfo || isImportingYoutube || !youtubeUrl.trim()}
                  className="min-w-36"
                >
                  {isImportingYoutube ? (
                    <>
                      <Loader2 className="mr-2 size-4 animate-spin" />
                      Đang tải về...
                    </>
                  ) : isLoadingYtInfo ? (
                    <>
                      <Loader2 className="mr-2 size-4 animate-spin" />
                      Đang kiểm tra...
                    </>
                  ) : youtubeInfo ? (
                    <>
                      <CheckCircle2 className="mr-2 size-4" />
                      Tải về & Lưu Media
                    </>
                  ) : (
                    <>
                      Tiếp tục
                      <ArrowRight className="ml-2 size-4" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
