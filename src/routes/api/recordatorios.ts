import { createFileRoute } from "@tanstack/react-router";

// Recordatorio de actividad: lista las matrículas sin actividad en 14 días y, con ?enviar=1,
// envía el email. Protegida con la cabecera `Authorization: Bearer <CRON_SECRET>`.
// No hay cron automático: se llama a mano (o desde un cron externo si algún día hace falta).
export const Route = createFileRoute("/api/recordatorios")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { autorizado, buscarInactivos, enviarRecordatorios } =
          await import("@/lib/recordatorios.server");
        if (!autorizado(request.headers.get("authorization"))) {
          return new Response("No autorizado", { status: 401 });
        }

        const url = new URL(request.url);
        const inactivos = await buscarInactivos(new Date());
        const lista = inactivos.map((m) => ({
          userId: m.userId,
          courseId: m.courseId,
          curso: m.slug,
          ultimoAcceso: m.lastAccessedAt ?? m.purchasedAt,
        }));

        if (url.searchParams.get("enviar") !== "1") {
          return Response.json({ inactivos: lista, enviados: [] });
        }
        return Response.json({ inactivos: lista, enviados: await enviarRecordatorios(inactivos) });
      },
    },
  },
});
