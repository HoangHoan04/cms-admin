import { ROUTES } from "@/common/constants";
import { enumData } from "@/common/enums";
import { LoadingScreen } from "@/components/common/LoadingScreen";
import { ZonePreviewSVG } from "@/components/common/ZonePreviewSVG";
import ActionLog from "@/components/layout/ActionLog";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusTag } from "@/components/ui/status-tag";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { PlaylistDto } from "@/dto/playlist.dto";
import { useListPlaylistItems, useListPlaylistTargets, usePlaylistDetail } from "@/hooks/playlist";
import { useRouter } from "@/routes/hooks";
import { ArrowLeft, Calendar, History, Layout, ListVideo } from "lucide-react";
import { useParams } from "react-router-dom";

export default function DetailPlaylistPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: playlist, isLoading } = usePlaylistDetail(id);
  const { data: items } = useListPlaylistItems(id ? { playlistId: id } : null);
  const { data: targets } = useListPlaylistTargets(id);

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!playlist) {
    return (
      <BaseView>
        <p className="p-6 text-sm text-muted-foreground">Không tìm thấy playlist</p>
      </BaseView>
    );
  }

  const canSchedule = playlist.approvalStatus === enumData.PLAYLIST_STATUS.APPROVED.code;

  const tabs = [
    {
      key: "info",
      title: "Thông tin",
      content: (
        <div className="space-y-4 p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Button variant="outline" size="icon" onClick={() => router.back()}>
                <ArrowLeft className="size-4" />
              </Button>
              <h1 className="text-xl font-semibold">{playlist.name}</h1>
            </div>
            {canSchedule && (
              <Button
                onClick={() =>
                  router.push(
                    ROUTES.MAIN.CAMPAIGN_MANAGER.children.SCHEDULE_MANAGER.children.ASSIGN_SCHEDULE.path.replace(
                      ":playlistId",
                      playlist.id,
                    ),
                  )
                }
              >
                <Calendar className="size-4 mr-2" />
                Thiết lập lịch phát
              </Button>
            )}
          </div>

          <div className="space-y-4">
            <PlaylistInfo
              playlist={playlist}
              targetCount={targets?.length}
              itemCount={items?.length}
            />
            <PlaylistItemsCard items={items || playlist.playlistItems || []} />
            <LayoutPreviewCard playlist={playlist} />
          </div>
        </div>
      ),
    },
    {
      key: "action-log",
      title: "Lịch sử thao tác",
      icon: <History className="size-3.5" />,
      content: (
        <ActionLog
          functionType="PlaylistEntity"
          functionId={playlist.id}
          title={`Lịch sử thao tác của danh sách phát: ${playlist.name}`}
        />
      ),
    },
  ];

  return <BaseView tabs={tabs} />;
}

function PlaylistInfo({
  playlist,
  targetCount,
  itemCount,
}: {
  playlist: PlaylistDto;
  targetCount?: number;
  itemCount?: number;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Layout className="size-4" /> Thông tin chung
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-muted-foreground">Tên playlist:</span>
          <p className="font-medium">{playlist.name}</p>
        </div>
        <div>
          <span className="text-muted-foreground">Layout:</span>
          <p className="font-medium">{playlist.layout?.name || "N/A"}</p>
        </div>
        <div>
          <span className="text-muted-foreground">Trạng thái duyệt:</span>
          <StatusTag
            colorClass={enumData.PLAYLIST_STATUS[playlist.approvalStatus]?.colorClass}
            value={enumData.PLAYLIST_STATUS[playlist.approvalStatus]?.name || "N/A"}
          />
        </div>
        <div>
          <span className="text-muted-foreground">Số media:</span>
          <p className="font-medium">{itemCount ?? playlist.playlistItems?.length ?? 0}</p>
        </div>
        <div>
          <span className="text-muted-foreground">Số lịch phát:</span>
          <p className="font-medium">{targetCount ?? playlist.playlistTargets?.length ?? 0}</p>
        </div>
        <div>
          <span className="text-muted-foreground">Trạng thái hoạt động:</span>
          <StatusTag
            severity={playlist.isDeleted ? "danger" : "success"}
            value={playlist.isDeleted ? "Ngưng" : "Hoạt động"}
          />
        </div>
      </CardContent>
    </Card>
  );
}

function PlaylistItemsCard({ items }: { items: NonNullable<PlaylistDto["playlistItems"]> }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <ListVideo className="size-4" /> Danh sách media ({items.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">Chưa có media nào</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Zone</TableHead>
                <TableHead>Media</TableHead>
                <TableHead>Thứ tự</TableHead>
                <TableHead>Thời lượng (s)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.zoneId}</TableCell>
                  <TableCell>{item.media?.name || item.mediaId}</TableCell>
                  <TableCell>{item.sortOrder}</TableCell>
                  <TableCell>{item.displayDuration}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

function LayoutPreviewCard({ playlist }: { playlist: PlaylistDto }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Layout className="size-4" /> Xem trước layout
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div
          className={`mx-auto rounded-md border bg-muted p-2 ${
            playlist.layout?.orientation === enumData.ORIENTATIONS.PORTRAIT.code
              ? "max-w-sm"
              : "max-w-3xl"
          }`}
        >
          <div
            className={
              playlist.layout?.orientation === enumData.ORIENTATIONS.PORTRAIT.code
                ? "aspect-9/16"
                : "aspect-video"
            }
          >
            <ZonePreviewSVG
              zones={playlist.layout?.zonesJson || []}
              orientation={playlist.layout?.orientation || "LANDSCAPE"}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
