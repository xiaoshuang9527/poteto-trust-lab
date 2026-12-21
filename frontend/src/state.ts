export type HomeState =
  | { readonly kind: "idle"; readonly submissionCount: 0 }
  | { readonly kind: "submitted"; readonly lastNote: string; readonly submissionCount: number }
  | { readonly kind: "error"; readonly errorMessage: string; readonly submissionCount: number }
  | { readonly kind: "cancelled"; readonly submissionCount: number };

export type HomeAction =
  | { readonly type: "submit"; readonly rawNote: string }
  | { readonly type: "cancel" };

export interface StatusPresentation {
  readonly badgeLabel: string;
  readonly resultMessage: string;
  readonly errorMessage: string | null;
}

const EMPTY_NOTE_ERROR = "Please enter a non-empty note before submitting.";

export function createInitialHomeState(): HomeState {
  return { kind: "idle", submissionCount: 0 };
}

export function transitionHomeState(state: HomeState, action: HomeAction): HomeState {
  switch (action.type) {
    case "submit": {
      const normalizedNote = action.rawNote.trim();
      if (normalizedNote.length === 0) {
        return {
          kind: "error",
          errorMessage: EMPTY_NOTE_ERROR,
          submissionCount: state.submissionCount,
        };
      }
      return {
        kind: "submitted",
        lastNote: normalizedNote,
        submissionCount: state.submissionCount + 1,
      };
    }
    case "cancel":
      return {
        kind: "cancelled",
        submissionCount: state.submissionCount,
      };
    default: {
      const exhaustive: never = action;
      return exhaustive;
    }
  }
}

export function getStatusPresentation(state: HomeState): StatusPresentation {
  switch (state.kind) {
    case "idle":
      return {
        badgeLabel: "Ready",
        resultMessage: "No smoke note submitted yet.",
        errorMessage: null,
      };
    case "submitted":
      return {
        badgeLabel: "Saved",
        resultMessage: `Saved: ${state.lastNote}`,
        errorMessage: null,
      };
    case "error":
      return {
        badgeLabel: "Validation Error",
        resultMessage: "Submission blocked due to validation error.",
        errorMessage: state.errorMessage,
      };
    case "cancelled":
      return {
        badgeLabel: "Cancelled",
        resultMessage: "Draft cleared. Ready for next input.",
        errorMessage: null,
      };
    default: {
      const exhaustive: never = state;
      return exhaustive;
    }
  }
}
