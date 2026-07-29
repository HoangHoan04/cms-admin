import { ROUTES } from "@/common/constants";
import { enumData } from "@/common/enums";
import { LoadingScreen } from "@/components/common/LoadingScreen";
import { ZonePreviewLegend, ZonePreviewSVG } from "@/components/common/ZonePreviewSVG";
import BaseView from "@/components/layout/BaseView";
import { CommonActions } from "@/components/layout/CommonActions";
import { RowActions } from "@/components/layout/RowActions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusTag } from "@/components/ui/status-tag";
import { useLayoutDetail } from "@/hooks/layout";
import { useRouter } from "@/routes/hooks";
import { ArrowLeft, Layout } from "lucide-react";
import { useParams } from "react-router-dom";

export default function DetailLayoutPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, isLoading } = useLayoutDetail(id);

  if (isLoading || !data) {
    return <LoadingScreen />;
  }

  return (
    <BaseView>
      <div className="flex items-center gap-3 mb-4">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="size-4" />
        </Button>
        <h1 className="text-xl font-semibold">{data.name}</h1>
        <Badge variant="outline">{data.orientation}</Badge>
        <StatusTag
          severity={data.isDeleted ? "danger" : "success"}
          value={data.isDeleted ? "Ngưng" : "Hoạt động"}
        />
        <div className="ml-auto">
          <RowActions
            actions={[
              CommonActions.update(
                () =>
                  router.push(
                    ROUTES.MAIN.LAYOUT_MANAGER.children.LAYOUT_LIST.children.EDIT_LAYOUT.path.replace(
                      ":id",
                      data.id,
                    ),
                  ),
                "Chỉnh sửa",
              ),
            ]}
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Layout className="size-4" /> Xem trước bố cục
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            className={`mx-auto rounded-md border bg-muted p-2 ${
              data.orientation === enumData.ORIENTATIONS.PORTRAIT.code ? "max-w-sm" : "max-w-3xl"
            }`}
          >
            <div
              className={
                data.orientation === enumData.ORIENTATIONS.PORTRAIT.code
                  ? "aspect-9/16"
                  : "aspect-video"
              }
            >
              <ZonePreviewSVG zones={data.zonesJson} orientation={data.orientation} />
            </div>
          </div>
          <ZonePreviewLegend zones={data.zonesJson} />
        </CardContent>
      </Card>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-base">Thông tin cơ bản</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">Tên layout:</span>
            <p className="font-medium">{data.name}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Hướng màn hình:</span>
            <p className="font-medium">{data.orientation}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Số vùng:</span>
            <p className="font-medium">{data.zonesJson?.length || 0}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Trạng thái:</span>
            <p className="font-medium">{data.isDeleted ? "Ngưng hoạt động" : "Hoạt động"}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Ngày tạo:</span>
            <p className="font-medium">{data.createdAt ? String(data.createdAt) : "N/A"}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Cập nhật:</span>
            <p className="font-medium">{data.updatedAt ? String(data.updatedAt) : "N/A"}</p>
          </div>
        </CardContent>
      </Card>
    </BaseView>
  );
}
