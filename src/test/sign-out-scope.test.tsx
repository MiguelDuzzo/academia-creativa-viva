import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { supabase } from "@/integrations/supabase/client";
import { AuthProvider, useAuth } from "@/lib/auth";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
      getSession: vi.fn(async () => ({ data: { session: null } })),
      getUser: vi.fn(),
      signOut: vi.fn(async () => ({ error: null })),
    },
    from: vi.fn(),
  },
}));

function BotonSalir() {
  const { cerrarSesion } = useAuth();
  return <button onClick={() => void cerrarSesion()}>Salir</button>;
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("Sign out", () => {
  it("only ends the session on the current device", async () => {
    const queryClient = new QueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <BotonSalir />
        </AuthProvider>
      </QueryClientProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Salir" }));
    await waitFor(() => expect(supabase.auth.signOut).toHaveBeenCalledTimes(1));
    expect(supabase.auth.signOut).toHaveBeenCalledWith({ scope: "local" });
  });
});
