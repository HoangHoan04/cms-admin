import BaseView from "@/components/layout/BaseView";
import { Stepper } from "@/components/layout/Stepper";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { PlaylistDto } from "@/dto/playlist.dto";
import { useRouter } from "@/routes/hooks";
import { ArrowLeft, Film, Info, Monitor } from "lucide-react";
import { useEffect, useMemo } from "react";
import { useWizard } from "./PlaylistWizardProvider";
import { StepInfo } from "./StepInfo";
import { StepMedia } from "./StepMedia";
import { StepPreview } from "./StepPreview";

const STEPS = [
  { id: "info", label: "Thông tin", icon: Info },
  { id: "media", label: "Media", icon: Film },
  { id: "preview", label: "Xem trước", icon: Monitor },
];

export function WizardInner({ initData }: { initData?: PlaylistDto }) {
  const { state, dispatch, goToStep } = useWizard();
  const router = useRouter();

  useEffect(() => {
    if (initData) {
      dispatch({ type: "SET_EDIT", payload: initData as any });
    }
  }, [initData, dispatch]);

  const stepComponents = useMemo(
    () => [
      <StepInfo key="info" onNext={() => goToStep(1)} />,
      <StepMedia key="media" onNext={() => goToStep(2)} onBack={() => goToStep(0)} />,
      <StepPreview key="preview" onBack={() => goToStep(1)} />,
    ],
    [goToStep],
  );

  return (
    <BaseView>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="size-4" />
          </Button>
          <h1 className="text-xl font-semibold">
            {state.isEdit ? "Chỉnh sửa Playlist" : "Tạo Playlist"}
          </h1>
          {state.playlistId && (
            <span className="text-xs text-muted-foreground font-mono">
              ID: {state.playlistId.slice(0, 8)}...
            </span>
          )}
        </div>
      </div>

      <Card className="p-4 mb-6">
        <Stepper
          steps={STEPS}
          currentStep={state.step}
          completedSteps={state.completedSteps}
          onStepClick={(step) => {
            if (step === 0 || state.playlistId) {
              goToStep(step);
            }
          }}
        />
      </Card>

      <div className="transition-opacity duration-200" key={state.step}>
        {stepComponents[state.step]}
      </div>
    </BaseView>
  );
}
