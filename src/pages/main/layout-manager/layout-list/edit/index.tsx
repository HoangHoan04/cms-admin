import { LoadingScreen } from "@/components/common/LoadingScreen";
import type { LayoutDto } from "@/dto/layout.dto";
import { useLayoutDetail } from "@/hooks/layout";
import { useParams } from "react-router-dom";
import AddLayoutPage from "../add";

export default function EditLayoutPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = useLayoutDetail(id);

  if (isLoading || !data) {
    return <LoadingScreen />;
  }

  return <AddLayoutPage initData={data as LayoutDto} isEdit={true} />;
}
