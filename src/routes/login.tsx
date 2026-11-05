import { createFileRoute } from "@tanstack/react-router";
import { DemoAccessForm } from "@/components/site/DemoAccessForm";
import { validarOrigenAcceso } from "@/lib/demo-access";

export const Route = createFileRoute("/login")({
  validateSearch: validarOrigenAcceso,
  head: () => ({ meta: [
    { title: "Iniciar sesión demo — Academia Creativa" },
    { name: "description", content: "Acceso de demostración a Academia Creativa, sin cuentas reales." },
    { property: "og:title", content: "Iniciar sesión demo — Academia Creativa" },
    { property: "og:description", content: "Acceso ficticio al espacio de aprendizaje de Academia Creativa." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Login,
});
function Login() {
  const { curso } = Route.useSearch();
  return <DemoAccessForm curso={curso} />;
}