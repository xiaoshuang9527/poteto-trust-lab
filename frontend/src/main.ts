import "./styles.css";
import {
  createInitialHomeState,
  getStatusPresentation,
  transitionHomeState,
  type HomeState,
} from "./state";

function requireElement<T extends Element>(
  selector: string,
  ctor: new (...args: never[]) => T,
): T {
  const element = document.querySelector(selector);
  if (!(element instanceof ctor)) {
    throw new Error(`Expected element matching "${selector}" to be an instance of ${ctor.name}`);
  }
  return element;
}

function render(
  state: HomeState,
  elements: {
    readonly statusBadge: HTMLElement;
    readonly resultMessage: HTMLElement;
    readonly submissionCount: HTMLElement;
    readonly errorAlert: HTMLElement;
  },
): void {
  const presentation = getStatusPresentation(state);

  elements.statusBadge.textContent = presentation.badgeLabel;
  elements.statusBadge.dataset.state = state.kind;
  elements.resultMessage.textContent = presentation.resultMessage;
  elements.submissionCount.textContent = String(state.submissionCount);

  if (presentation.errorMessage === null) {
    elements.errorAlert.textContent = "";
    elements.errorAlert.hidden = true;
  } else {
    elements.errorAlert.textContent = presentation.errorMessage;
    elements.errorAlert.hidden = false;
  }
}

function bootstrap(): void {
  const form = requireElement("#smoke-form", HTMLFormElement);
  const noteInput = requireElement("#smoke-note-input", HTMLInputElement);
  const cancelButton = requireElement("#cancel-button", HTMLButtonElement);
  const statusBadge = requireElement('[data-testid="status-badge"]', HTMLElement);
  const resultMessage = requireElement('[data-testid="result-message"]', HTMLElement);
  const submissionCount = requireElement('[data-testid="submission-count"]', HTMLElement);
  const errorAlert = requireElement('[role="alert"]', HTMLElement);

  const elements = {
    statusBadge,
    resultMessage,
    submissionCount,
    errorAlert,
  };

  let state: HomeState = createInitialHomeState();
  render(state, elements);

  form.addEventListener("submit", (event: SubmitEvent) => {
    event.preventDefault();
    state = transitionHomeState(state, { type: "submit", rawNote: noteInput.value });
    if (state.kind === "submitted") {
      noteInput.value = "";
    }
    render(state, elements);
  });

  cancelButton.addEventListener("click", () => {
    noteInput.value = "";
    state = transitionHomeState(state, { type: "cancel" });
    render(state, elements);
  });
}

bootstrap();
