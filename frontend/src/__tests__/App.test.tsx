import { MockedProvider } from "@apollo/client/testing";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useParams } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import App from "../App";
import { AuthProvider } from "../auth/AuthContext";
import { MY_BOARDS } from "../graphql/operations";
import { mockBoards, mockToken, mockUser } from "./fixtures/data";

// Keep routing real while leaving board subscriptions out of this test.
vi.mock("../pages/BoardPage", () => ({
  default: () => <h1>Board {useParams().id}</h1>,
}));

function renderRoute(path: string) {
  const boards = {
    request: { query: MY_BOARDS },
    result: { data: { myBoards: mockBoards } },
  };
  render(
    <MockedProvider mocks={[boards]}>
      <AuthProvider>
        <MemoryRouter initialEntries={[path]}>
          <App />
        </MemoryRouter>
      </AuthProvider>
    </MockedProvider>
  );
}

afterEach(() => localStorage.clear());

it.each(["/", "/board/board-1"])("redirects guests from %s to sign in", async (path) => {
  renderRoute(path);
  expect(await screen.findByRole("button", { name: /sign in/i })).toBeInTheDocument();
});

it("restores a session and preserves the board id on a deep link", async () => {
  localStorage.setItem("token", mockToken);
  localStorage.setItem("user", JSON.stringify(mockUser));
  renderRoute("/board/board-2");
  expect(await screen.findByRole("heading", { name: "Board board-2" })).toBeInTheDocument();
});

it("falls back to the board list and returns to sign in on logout", async () => {
  localStorage.setItem("token", mockToken);
  localStorage.setItem("user", JSON.stringify(mockUser));
  renderRoute("/unknown");
  expect(await screen.findByRole("link", { name: mockBoards[0].name })).toHaveAttribute(
    "href", "/board/board-1"
  );
  await userEvent.click(screen.getByRole("button", { name: /log out/i }));
  expect(await screen.findByRole("button", { name: /sign in/i })).toBeInTheDocument();
  expect(localStorage.getItem("token")).toBeNull();
});
