import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { EyeOff, Grid3X3, Magnet, Minus, PlusCircle, RotateCcw } from "lucide-react";

interface ZoneToolbarProps {
  showGrid: boolean;
  onToggleGrid: () => void;
  snapEnabled: boolean;
  onToggleSnap: () => void;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onAddZone: () => void;
}

export function ZoneToolbar({
  showGrid,
  onToggleGrid,
  snapEnabled,
  onToggleSnap,
  zoom,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onAddZone,
}: ZoneToolbarProps) {
  return (
    <TooltipProvider>
      <div className="flex items-center gap-1 px-3 py-1.5 bg-card border border-border rounded-lg shadow-sm">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" onClick={onAddZone}>
              <PlusCircle className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Thêm vùng</TooltipContent>
        </Tooltip>

        <div className="w-px h-5 bg-border mx-1" />

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" onClick={onToggleGrid}>
              {showGrid ? <Grid3X3 className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </Button>
          </TooltipTrigger>
          <TooltipContent>{showGrid ? "Ẩn lưới" : "Hiện lưới"}</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" onClick={onToggleSnap}>
              <Magnet
                className={`h-4 w-4 ${snapEnabled ? "text-accent-primary" : "text-muted-foreground"}`}
              />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{snapEnabled ? "Tắt snap" : "Bật snap"}</TooltipContent>
        </Tooltip>

        <div className="w-px h-5 bg-border mx-1" />

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" onClick={onZoomOut}>
              <Minus className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Thu nhỏ</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" onClick={onResetZoom}>
              <span className="font-mono text-xs min-w-[3ch] text-center">
                {Math.round(zoom * 100)}%
              </span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Đặt lại thu phóng</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" onClick={onZoomIn}>
              <PlusCircle className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Phóng to</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" onClick={onResetZoom}>
              <RotateCcw className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Reset</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
