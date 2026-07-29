import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ZoneDto } from "@/dto/layout.dto";
import { PlusCircle, Trash2 } from "lucide-react";

interface ZoneListPanelProps {
  zones: ZoneDto[];
  onChange: (zones: ZoneDto[]) => void;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function ZoneListPanel({ zones, onChange, selectedId, onSelect }: ZoneListPanelProps) {
  const updateZone = (id: string, field: keyof ZoneDto, value: string | number) => {
    onChange(zones.map((z) => (z.id === id ? { ...z, [field]: value } : z)));
  };

  return (
    <div className="space-y-3 max-h-130 overflow-y-auto pr-1">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">Danh sách vùng</Label>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => {
            const maxId = zones.reduce((m, z) => Math.max(m, Number(z.id)), 0);
            onChange([
              ...zones,
              {
                id: String(maxId + 1),
                label: `Zone ${maxId + 1}`,
                x: 10 + zones.length * 5,
                y: 10 + zones.length * 5,
                width: 30,
                height: 25,
              },
            ]);
          }}
        >
          <PlusCircle className="h-4 w-4" />
        </Button>
      </div>

      {zones.map((zone) => (
        <div
          key={zone.id}
          className={`p-3 rounded-lg border transition-colors cursor-pointer
            ${
              selectedId === zone.id
                ? "border-[#00D9C0] bg-accent/5"
                : "border-border hover:border-muted-foreground/30"
            }`}
          onClick={() => onSelect(zone.id)}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono font-medium text-muted-foreground">#{zone.id}</span>
            <Button
              variant="ghost"
              size="icon-xs"
              className="text-destructive/60 hover:text-destructive"
              onClick={(e) => {
                e.stopPropagation();
                onChange(zones.filter((z) => z.id !== zone.id));
              }}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-[10px] text-muted-foreground">Label</Label>
              <Input
                className="h-7 text-xs"
                value={zone.label || ""}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => updateZone(zone.id, "label", e.target.value)}
              />
            </div>
            <div>
              <Label className="text-[10px] text-muted-foreground">X (%)</Label>
              <Input
                className="h-7 text-xs font-mono"
                type="number"
                min={0}
                max={100}
                step={0.5}
                value={zone.x}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => updateZone(zone.id, "x", Number(e.target.value))}
              />
            </div>
            <div>
              <Label className="text-[10px] text-muted-foreground">Y (%)</Label>
              <Input
                className="h-7 text-xs font-mono"
                type="number"
                min={0}
                max={100}
                step={0.5}
                value={zone.y}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => updateZone(zone.id, "y", Number(e.target.value))}
              />
            </div>
            <div>
              <Label className="text-[10px] text-muted-foreground">Rộng (%)</Label>
              <Input
                className="h-7 text-xs font-mono"
                type="number"
                min={2}
                max={100}
                step={0.5}
                value={zone.width}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => updateZone(zone.id, "width", Number(e.target.value))}
              />
            </div>
            <div>
              <Label className="text-[10px] text-muted-foreground">Cao (%)</Label>
              <Input
                className="h-7 text-xs font-mono"
                type="number"
                min={2}
                max={100}
                step={0.5}
                value={zone.height}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => updateZone(zone.id, "height", Number(e.target.value))}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
