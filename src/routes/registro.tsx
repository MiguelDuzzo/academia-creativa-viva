import { createFileRoute } from "@tanstack/react-router";
import { DemoAccessForm } from "@/components/site/DemoAccessForm";
import { validarOrigenAcceso } from "@/lib/demo-access";

export const Route = createFileRoute("/registro")({
  validateSearch: validarOrigenAcceso,
  head: () => ({ meta: [
    { title: "Registro demo — Academia Creativa" },
    { name: "description", content: "Formulario de registro ficticio de Academia Creativa. Sin creación de cuentas ni envío de datos." },
    { property: "og:title", content: "Registro demo — Academia Creativa" },
    { property: "og:description", content: "Prepara tu acceso de demostración al aprendizaje creativo." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Registro,
});
function Registro() {
  const { curso } = Route.useSearch();
  return <DemoAccessForm registro curso={curso} />;
}