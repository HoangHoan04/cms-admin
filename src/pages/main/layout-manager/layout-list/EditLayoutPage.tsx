import { EmptyState } from "@/components/common/EmptyState";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { useLayoutDetail } from "@/hooks/layout";
import { LayoutTemplate } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import LayoutEditor from "./LayoutEditor";
import { layoutPaths } from "./paths";

export default function EditLayoutPage() {
  const { id } = useParams();
  const { data: layout, isLoading } = useLayoutDetail(id);

  if (isLoading) return <BaseView isLoading />;
  if (!layout) {
    return (
      <BaseView>
        <EmptyState icon={LayoutTemplate} title="Không tìm thấy bố cục này">
          <Button variant="outline" asChild>
            <Link to={layoutPaths.list}>Về danh sách</Link>
          </Button>
        </EmptyState>
      </BaseView>
    );
  }
  return <LayoutEditor key={layout.id} layout={layout} />;
}
