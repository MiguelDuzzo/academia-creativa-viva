import { createFileRoute } from "@tanstack/react-router";
import { AuthAccessForm } from "@/components/site/AuthAccessForm";
import { validarOrigenAcceso } from "@/lib/demo-access";

export const Route = createFileRoute("/registro")({
  validateSearch: validarOrigenAcceso,
  head: () => ({ meta: [
    { title: "Crear cuenta — Academia Creativa" },
    { name: "description", content: "Crea tu cuenta de Academia Creativa para acceder a tu espacio de aprendizaje." },
    { property: "og:title", content: "Crear cuenta — Academia Creativa" },
    { property: "og:description", content: "Registro en el espacio de aprendizaje de Academia Creativa." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Registro,
});
function Registro() {
  const { curso } = Route.useSearch();
  return <AuthAccessForm registro curso={curso} />;
}
