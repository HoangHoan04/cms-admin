import { ROUTES } from "@/common/constants";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import StatusPage from "./StatusPage";

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="h-dvh">
      <StatusPage
        code="404"
        title="Trang này không tồn tại"
        description="Đường dẫn có thể đã đổi hoặc nội dung đã bị xoá."
      >
        <Button variant="outline" onClick={() => navigate(-1)}>
          <ArrowLeft />
          Quay lại
        </Button>
        <Button asChild>
          <Link to={ROUTES.MAIN.HOME.path}>Về Tổng quan</Link>
        </Button>
      </StatusPage>
    </div>
  );
}
