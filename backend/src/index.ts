import { Elysia, t } from "elysia";
import { cors } from "@elysiajs/cors";
import { sendViewingEmails } from "./mailer";

const PORT = Number(process.env.PORT || 4000);
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const app = new Elysia()
  .use(
    cors({
      origin: (request) => {
        const origin = request.headers.get("origin");
        if (!origin) return true;
        if (allowedOrigins.includes("*")) return true;
        return allowedOrigins.includes(origin);
      },
      methods: ["GET", "POST", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  )
  .get("/", () => ({
    service: "Aurelia Residences API",
    status: "operational",
    endpoints: ["GET /health", "POST /api/contact"],
  }))
  .get("/health", () => ({
    status: "ok",
    timestamp: new Date().toISOString(),
    smtpConfigured: Boolean(process.env.SMTP_USER && process.env.SMTP_PASS),
  }))
  .post(
    "/api/contact",
    async ({ body, set }) => {
      try {
        const { confirmationSent, previewUrl } = await sendViewingEmails({
          name: body.name.trim(),
          email: body.email.trim(),
          phone: body.phone.trim(),
          preferredDate: body.preferredDate.trim(),
          message: body.message.trim(),
          residence: body.residence?.trim(),
        });

        return {
          success: true,
          message: "Your private viewing request has been received.",
          confirmationSent,
          ...(previewUrl ? { previewUrl } : {}),
        };
      } catch (error) {
        console.error("Failed to send viewing email:", error);
        set.status = 500;
        const msg =
          error instanceof Error
            ? error.message
            : "Unable to send email at this time.";
        return {
          success: false,
          error: msg,
        };
      }
    },
    {
      body: t.Object({
        name: t.String({ minLength: 2, maxLength: 120 }),
        email: t.String({ format: "email" }),
        phone: t.String({ minLength: 5, maxLength: 40 }),
        preferredDate: t.String({ minLength: 4, maxLength: 40 }),
        message: t.String({ maxLength: 2000 }),
        residence: t.Optional(t.String({ maxLength: 160 })),
      }),
    }
  )
  .listen(PORT);

console.log(
  `Aurelia Residences Elysia API running at http://${app.server?.hostname}:${app.server?.port}`
);
