import { formatDateTime } from "@/common/helpers";
import { InfoList } from "@/components/common/InfoList";
import { PersonCell } from "@/components/common/PersonAvatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { StatusTag } from "@/components/ui/status-tag";
import { getActionType, getLogSubject } from "@/config/status";
import type { ActionLogDto } from "@/dto";

const HIDDEN_KEYS = new Set([
  "id",
  "companyId",
  "updatedAt",
  "createdAt",
  "updatedBy",
  "createdBy",
  "version",
]);

/** Tên dễ hiểu của các trường hay gặp, trường khác giữ nguyên tên kỹ thuật */
const FIELD_NAMES: Record<string, string> = {
  name: "Tên",
  title: "Tiêu đề",
  code: "Mã",
  description: "Mô tả",
  isDeleted: "Đã tắt",
  status: "Trạng thái",
  approvalStatus: "Trạng thái duyệt",
  width: "Chiều rộng",
  height: "Chiều cao",
  orientation: "Hướng",
  zonesJson: "Các vùng",
  fullName: "Họ tên",
  email: "Email",
  phone: "Số điện thoại",
  address: "Địa chỉ",
  branchId: "Chi nhánh",
  groupId: "Nhóm thiết bị",
  layoutId: "Bố cục",
  startTime: "Giờ bắt đầu",
  endTime: "Giờ kết thúc",
  startDate: "Ngày bắt đầu",
  endDate: "Ngày kết thúc",
  priority: "Mức ưu tiên",
  duration: "Thời lượng",
  rejectReason: "Lý do từ chối",
};

const show = (value: unknown): string => {
  if (value === undefined || value === null || value === "") return "Trống";
  if (typeof value === "boolean") return value ? "Có" : "Không";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
};

const changesOf = ({ oldValue, newValue }: ActionLogDto) => {
  const before = oldValue ?? {};
  const after = newValue ?? {};
  return [...new Set([...Object.keys(before), ...Object.keys(after)])]
    .filter((key) => !HIDDEN_KEYS.has(key) && show(before[key]) !== show(after[key]))
    .map((key) => ({ key, before: before[key], after: after[key] }));
};

/** Một thao tác: ai làm, lúc nào và giá trị trước, sau của từng trường */
export default function ActionLogDetail({
  log,
  onClose,
}: {
  log: ActionLogDto;
  onClose: () => void;
}) {
  const type = getActionType(log.actionType);
  const changes = changesOf(log);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[680px]">
        <DialogHeader>
          <DialogTitle>Chi tiết thao tác</DialogTitle>
          <DialogDescription>{log.description}</DialogDescription>
        </DialogHeader>
        <InfoList
          items={[
            { label: "Người thực hiện", value: <PersonCell name={log.createdByName} /> },
            { label: "Hành động", value: <StatusTag tone={type.tone} value={type.name} /> },
            { label: "Đối tượng", value: getLogSubject(log.functionType) },
            { label: "Thời gian", value: formatDateTime(log.createdAt, "HH:mm:ss DD/MM/YYYY") },
            { label: "Địa chỉ IP", value: log.ipAddress, mono: true },
            { label: "Ghi chú", value: log.createdNote, hidden: !log.createdNote },
          ]}
        />
        {changes.length > 0 ? (
          <div className="overflow-hidden rounded-lg border border-border">
            <table className="w-full table-fixed">
              <thead>
                <tr className="h-8 bg-surface-2 text-left text-xs text-muted-foreground">
                  <th className="w-1/4 px-3 font-medium">Trường</th>
                  <th className="px-3 font-medium">Trước</th>
                  <th className="px-3 font-medium">Sau</th>
                </tr>
              </thead>
              <tbody>
                {changes.map((c) => (
                  <tr key={c.key} className="border-t border-border align-top">
                    <td className="px-3 py-2 break-words">{FIELD_NAMES[c.key] ?? c.key}</td>
                    <td className="px-3 py-2 break-words text-muted-foreground">
                      {show(c.before)}
                    </td>
                    <td className="px-3 py-2 break-words">{show(c.after)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-muted-foreground">Thao tác này không lưu giá trị trước và sau.</p>
        )}
      </DialogContent>
    </Dialog>
  );
}
