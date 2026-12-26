import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useRolesByUser, useSelectBoxRole } from "@/hooks/role";
import { Shield } from "lucide-react";

/** Các vai trò đang gán cho một nhân viên */
export function RoleBadges({ employeeId }: { employeeId: string }) {
  const { data: roleIds, isLoading } = useRolesByUser(employeeId);
  const { data: roles } = useSelectBoxRole();
  const assigned = roles?.filter((r) => roleIds.includes(r.id)) ?? [];

  if (isLoading) return <Skeleton className="h-6 w-28" />;
  if (!assigned.length) return <p className="text-muted-foreground">Chưa gán vai trò nào</p>;

  return (
    <div className="flex flex-wrap gap-1.5">
      {assigned.map((r) => (
        <Badge key={r.id} variant="outline">
          <Shield />
          {r.name}
        </Badge>
      ))}
    </div>
  );
}
