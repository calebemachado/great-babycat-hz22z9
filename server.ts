import express from "express";
import cors from "cors";
import { initTRPC } from "@trpc/server";
import * as trpcExpress from "@trpc/server/adapters/express";
import { z } from "zod";

const t = initTRPC.create();

// 1. Define the router (This is where you will do the practice challenge!)
const appRouter = t.router({
  health: t.procedure.query(() => {
    return "tRPC Backend is running perfectly!";
    import express from "express";
    import cors from "cors";
    import { initTRPC } from "@trpc/server";
    import * as trpcExpress from "@trpc/server/adapters/express";
    import { z } from "zod";

    // Mock database
    let mockDb = [
      { id: 1, modelName: "GPT-4-Turbo", status: "running", cost: 150.5 },
      { id: 2, modelName: "Llama-3", status: "failed", cost: 12.0 },
      { id: 3, modelName: "Claude-3", status: "completed", cost: 300.0 },
    ];

    const t = initTRPC.create();

    const appRouter = t.router({
      // WARNING: Messy endpoint #1
      // No validation, returns everything
      getAiModels: t.procedure.query(() => {
        return mockDb;
      }),

      // WARNING: Messy endpoint #2
      // Takes generic string, doesn't validate against an Enum, fake UI-blocking delay
      updateStatus: t.procedure
        .input(
          z.object({
            id: z.number(),
            newStatus: z.enum(["running", "failed", "completed", "stopped"]),
          })
        )
        .mutation(async ({ input }) => {
          await new Promise((resolve) => setTimeout(resolve, 2000)); // Fake slow DB

          const model = mockDb.find((m) => m.id === input.id);
          if (model) {
            model.status = input.newStatus;
          }
          return model;
        }),
    });

    export type AppRouter = typeof appRouter;

    const app = express();
    app.use(cors());
    app.use(
      "/trpc",
      trpcExpress.createExpressMiddleware({ router: appRouter })
    );

    app.listen(4000, () => {
      console.log("Backend running on http://localhost:4000");
    });
  }),
});

export type AppRouter = typeof appRouter;

// 2. Start the Express server
const app = express();
app.use(cors()); // Allows the frontend to talk to the backend

app.use(
  "/trpc",
  trpcExpress.createExpressMiddleware({
    router: appRouter,
  })
);

app.listen(4000, () => {
  console.log("Backend running on http://localhost:4000");
});
