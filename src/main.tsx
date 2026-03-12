import React from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { httpBatchLink } from "@trpc/client";
import { createTRPCReact } from "@trpc/react-query";
import type { AppRouter } from "../server"; // Imports types from backend WITHOUT bundling it!

// 1. Initialize tRPC client
const trpc = createTRPCReact<AppRouter>();
const queryClient = new QueryClient();
const trpcClient = trpc.createClient({
  links: [httpBatchLink({ url: "/trpc" })],
});

// 2. The App Component
function App() {
  const { data: models, isLoading } = trpc.getAiModels().useQuery();

  const updateMutation = trpc.updateStatus.useMutation();

  const handleUpdate = async (id: number) => {
    setLoadingId(id);
    // Passing hardcoded string, no strict type safety
    await updateMutation.mutateAsync({ id, newStatus: "stopped" });

    // Anti-pattern: Manually mutating local array instead of using cache/optimistic updates
    const updatedModels = localModels.map((m) =>
      m.id === id ? { ...m, status: "stopped" } : m
    );
    setLocalModels(updatedModels);
    setLoadingId(null);
  };

  if (isLoading) return <div>Loading AI Models...</div>;
  if (!models) return <div>No models found</div>;

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h1>AI Training Dashboard</h1>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
          maxWidth: "400px",
        }}
      >
        {localModels.map((model) => (
          <div
            key={model.id}
            style={{
              border: "1px solid #ccc",
              padding: "1rem",
              borderRadius: "8px",
            }}
          >
            <h2>{model.modelName}</h2>
            <p>Status: {model.status}</p>
            <p>Cost: ${model.cost}</p>
            <button
              style={{
                marginTop: "10px",
                padding: "8px 16px",
                background: "#e74c3c",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
              onClick={() => handleUpdate(model.id)}
              disabled={loadingId === model.id}
            >
              {loadingId === model.id ? "Stopping..." : "Stop Job"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// 3. Render Application
createRoot(document.getElementById("root")!).render(
  <trpc.Provider client={trpcClient} queryClient={queryClient}>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </trpc.Provider>
);
