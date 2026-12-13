import { createFileRoute } from "@tanstack/react-router";

// Webhook de Stripe: primera vía para activar la matrícula tras el pago.
// La firma se verifica con el cuerpo en bruto; sin firma válida no se toca la base de datos.
export const Route = createFileRoute("/api/stripe/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { getStripe, registrarCompra } = await import("@/lib/pagos.server");
        const { avisarCompra } = await import("@/lib/emails.server");

        const firma = request.headers.get("stripe-signature");
        const secreto = process.env["STRIPE_WEBHOOK_SECRET"];
        if (!firma || !secreto) return new Response("Falta la firma", { status: 400 });

        const cuerpo = await request.text();
        let evento;
        try {
          evento = await getStripe().webhooks.constructEventAsync(cuerpo, firma, secreto);
        } catch {
          return new Response("Firma no válida", { status: 400 });
        }

        if (
          evento.type === "checkout.session.completed" ||
          evento.type === "checkout.session.async_payment_succeeded"
        ) {
          try {
            await registrarCompra(evento.data.object, avisarCompra);
          } catch (error) {
            console.error("[webhook] No se ha podido registrar la compra:", error);
            // 500 para que Stripe reintente el evento más tarde.
            return new Response("Error al registrar la compra", { status: 500 });
          }
        }

        return Response.json({ recibido: true });
      },
    },
  },
});
