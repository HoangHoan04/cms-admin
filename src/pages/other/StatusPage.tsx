import { Logo } from "@/components/common/Logo";
import type { ReactNode } from "react";

interface StatusPageProps {
  code: string;
  title: string;
  description: string;
  children: ReactNode;
}

/** Khung chung của trang 404 và 500 */
export default function StatusPage({ code, title, description, children }: StatusPageProps) {
  return (
    <div className="flex min-h-full flex-col bg-background">
      <div className="p-6 sm:p-9">
        <Logo />
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-5 pb-28 text-center">
        <div className="grid h-36 w-64 max-w-full place-items-center rounded-lg border border-border bg-surface-2">
          <span className="font-display text-[56px] leading-none font-bold text-ink-2">{code}</span>
        </div>
        <div className="flex max-w-md flex-col gap-2">
          <h1 className="text-xl font-semibold">{title}</h1>
          <p className="text-muted-foreground">{description}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">{children}</div>
      </div>
    </div>
  );
}
