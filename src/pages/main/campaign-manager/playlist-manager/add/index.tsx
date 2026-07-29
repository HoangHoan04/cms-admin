import type { PlaylistDto } from "@/dto";
import { PlaylistWizardProvider, WizardInner } from "../wizard";

export default function AddPlaylistPage({ initData }: { initData?: PlaylistDto }) {
  return (
    <PlaylistWizardProvider isEdit={!!initData}>
      <WizardInner initData={initData} />
    </PlaylistWizardProvider>
  );
}
