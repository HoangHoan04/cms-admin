import type { LayoutSelectDto, ZoneDto } from "@/dto/layout.dto";
import type { PlaylistDto, PlaylistItemDto, PlaylistTargetDto } from "@/dto/playlist.dto";
import { createContext, useCallback, useContext, useMemo, useReducer } from "react";

export interface WizardState {
  step: number;
  playlistId: string | null;
  name: string;
  layoutId: string;
  selectedLayout: LayoutSelectDto | null;
  zones: ZoneDto[];
  items: PlaylistItemDto[];
  targets: PlaylistTargetDto[];
  completedSteps: Set<string>;
  isEdit: boolean;
}

type WizardAction =
  | { type: "SET_STEP"; payload: number }
  | {
      type: "SET_PLAYLIST";
      payload: { id: string; name: string; layoutId: string };
    }
  | { type: "SET_LAYOUT"; payload: LayoutSelectDto }
  | { type: "SET_ITEMS"; payload: PlaylistItemDto[] }
  | { type: "SET_TARGETS"; payload: PlaylistTargetDto[] }
  | { type: "COMPLETE_STEP"; payload: string }
  | { type: "SET_EDIT"; payload: PlaylistDto & { layout?: LayoutSelectDto } };

function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case "SET_STEP":
      return { ...state, step: action.payload };
    case "SET_PLAYLIST":
      return {
        ...state,
        playlistId: action.payload.id,
        name: action.payload.name,
        layoutId: action.payload.layoutId,
      };
    case "SET_LAYOUT":
      return {
        ...state,
        layoutId: action.payload.id,
        selectedLayout: action.payload,
        zones: action.payload.zonesJson || [],
      };
    case "SET_ITEMS":
      return { ...state, items: action.payload };
    case "SET_TARGETS":
      return { ...state, targets: action.payload };
    case "COMPLETE_STEP":
      return {
        ...state,
        completedSteps: new Set([...state.completedSteps, action.payload]),
      };
    case "SET_EDIT": {
      const p = action.payload;
      return {
        ...state,
        playlistId: p.id,
        name: p.name,
        layoutId: p.layoutId,
        zones: p.layout?.zonesJson || [],
        items: p.playlistItems || [],
        targets: p.playlistTargets || [],
        selectedLayout: p.layout
          ? {
              id: p.layout.id,
              name: p.layout.name,
              orientation: p.layout.orientation,
              width: p.layout.width || 1920,
              height: p.layout.height || 1080,
              zonesJson: p.layout.zonesJson || [],
            }
          : null,
        completedSteps: new Set(["info", ...(p.playlistItems?.length ? ["media"] : [])]),
        isEdit: true,
      };
    }
    default:
      return state;
  }
}

function createInitialState(isEdit = false): WizardState {
  return {
    step: 0,
    playlistId: null,
    name: "",
    layoutId: "",
    selectedLayout: null,
    zones: [],
    items: [],
    targets: [],
    completedSteps: new Set(),
    isEdit,
  };
}

interface WizardContextValue {
  state: WizardState;
  dispatch: React.Dispatch<WizardAction>;
  goToStep: (step: number) => void;
  completeStep: (stepId: string) => void;
}

const WizardContext = createContext<WizardContextValue | null>(null);

export function PlaylistWizardProvider({
  children,
  isEdit = false,
}: {
  children: React.ReactNode;
  isEdit?: boolean;
}) {
  const [state, dispatch] = useReducer(wizardReducer, undefined, () => createInitialState(isEdit));

  const goToStep = useCallback(
    (step: number) => {
      if (step < 0 || step > 2) return;
      dispatch({ type: "SET_STEP", payload: step });
    },
    [dispatch],
  );

  const completeStep = useCallback(
    (stepId: string) => dispatch({ type: "COMPLETE_STEP", payload: stepId }),
    [],
  );

  const value = useMemo(
    () => ({ state, dispatch, goToStep, completeStep }),
    [state, goToStep, completeStep],
  );

  return <WizardContext.Provider value={value}>{children}</WizardContext.Provider>;
}

export function useWizard() {
  const ctx = useContext(WizardContext);
  if (!ctx) throw new Error("useWizard must be used within PlaylistWizardProvider");
  return ctx;
}
