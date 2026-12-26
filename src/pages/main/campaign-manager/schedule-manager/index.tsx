import { Segmented } from "@/components/common/Segmented";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { CalendarPlus } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import ScheduleForm from "./ScheduleForm";
import ScheduleList from "./ScheduleList";
import ScheduleTimeline from "./ScheduleTimeline";

const views = [
  { value: "day", label: "Ngày" },
  { value: "list", label: "Danh sách" },
];

export default function ScheduleManagerPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const view = searchParams.get("view") === "list" ? "list" : "day";
  const [adding, setAdding] = useState(false);

  const viewSwitch = (
    <Segmented
      label="Kiểu xem"
      options={views}
      value={view}
      onChange={(next) => setSearchParams({ view: next }, { replace: true })}
    />
  );

  return (
    <BaseView
      className="flex flex-col"
      actions={
        <Button onClick={() => setAdding(true)}>
          <CalendarPlus />
          Đặt lịch phát
        </Button>
      }
    >
      {view === "day" ? (
        <ScheduleTimeline viewSwitch={viewSwitch} />
      ) : (
        <ScheduleList viewSwitch={viewSwitch} />
      )}
      {adding && <ScheduleForm onClose={() => setAdding(false)} />}
    </BaseView>
  );
}
