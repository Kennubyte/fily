// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import App from "../src/App";

vi.mock("../src/peerManager", () => ({
  connectToPeer: vi.fn(), createPeer: vi.fn(), downloadableFileCallback: vi.fn(), stopSharing: vi.fn(),
}));
vi.mock("solid-toast", () => ({ default: { success: vi.fn(), error: vi.fn() } }));
import toast from "solid-toast";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

test("copies the displayed CLI command and reports success", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  render(() => <App />);
  fireEvent.click(screen.getByText("How to Use?"));
  const command = screen.getByText(/curl -fsSL/).textContent;
  fireEvent.click(screen.getByRole("button", { name: /copy/i }));
  await waitFor(() => expect(writeText).toHaveBeenCalledWith(command));
  await waitFor(() => expect(toast.success).toHaveBeenCalled());
});

test("reports a clipboard failure without claiming success", async () => {
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: vi.fn().mockRejectedValue(new Error("denied")) } });
  vi.mocked(toast.success).mockClear();
  render(() => <App />);
  fireEvent.click(screen.getByText("How to Use?"));
  fireEvent.click(screen.getByRole("button", { name: /copy/i }));
  await waitFor(() => expect(toast.error).toHaveBeenCalled());
  expect(toast.success).not.toHaveBeenCalled();
});

test("reports when the clipboard API is unavailable", async () => {
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined });
  vi.mocked(toast.error).mockClear();
  vi.mocked(toast.success).mockClear();
  render(() => <App />);
  fireEvent.click(screen.getByText("How to Use?"));
  fireEvent.click(screen.getByRole("button", { name: /copy/i }));
  await waitFor(() => expect(toast.error).toHaveBeenCalled());
  expect(toast.success).not.toHaveBeenCalled();
});
