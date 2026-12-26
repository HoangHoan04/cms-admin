import { formatDateTime } from "@/common/helpers";
import { EmptyState } from "@/components/common/EmptyState";
import { PersonAvatar } from "@/components/common/PersonAvatar";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { StatusTag } from "@/components/ui/status-tag";
import { getActionType } from "@/config/status";
import type { ActionLogDto } from "@/dto";
import { usePaginationActionLog } from "@/hooks/action-log";
import { History } from "lucide-react";
import { useState } from "react";
import ActionLogDetail from "./ActionLogDetail";

const STEP = 20;

/** Lịch sử thao tác của một bản ghi, dạng dòng thời gian */
export default function ActionLog({
  functionType,
  functionId,
}: {
  functionType: string;
  functionId: string;
}) {
  const [take, setTake] = useState(STEP);
  const [selected, setSelected] = useState<ActionLogDto | null>(null);
  const { data, total, isLoading } = usePaginationActionLog({
    skip: 0,
    take,
    where: { functionId, functionType },
  });

  if (isLoading) {
    return (
      <div className="grid flex-1 place-items-center py-10">
        <Spinner className="size-5 text-muted-foreground" />
      </div>
    );
  }

  if (!data.length) {
    return <EmptyState icon={History} title="Chưa có thao tác nào" />;
  }

  return (
    <>
      <ol>
        {data.map((log) => {
          const type = getActionType(log.actionType);
          return (
            <li key={log.id}>
              <button
                type="button"
                onClick={() => setSelected(log)}
                className="flex w-full gap-3 rounded-md px-2 py-2.5 text-left hover:bg-surface-2"
              >
                <PersonAvatar name={log.createdByName} className="mt-0.5" />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-medium">{log.createdByName || "Hệ thống"}</span>
                    <StatusTag tone={type.tone} value={type.name} dot={false} />
                    <span className="ml-auto text-xs text-muted-foreground">
                      {formatDateTime(log.createdAt, "DD/MM/YYYY HH:mm")}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-ink-2">
                    {log.description || log.createdNote}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      {data.length < total && (
        <Button
          variant="ghost"
          className="mt-2 self-center"
          onClick={() => setTake((prev) => prev + STEP)}
        >
          Xem thêm {total - data.length} thao tác
        </Button>
      )}
      {selected && <ActionLogDetail log={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
