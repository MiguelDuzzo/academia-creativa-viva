import { createFileRoute } from "@tanstack/react-router";
import { AuthAccessForm } from "@/components/site/AuthAccessForm";
import { validarOrigenAcceso } from "@/lib/demo-access";

export const Route = createFileRoute("/login")({
  validateSearch: validarOrigenAcceso,
  head: () => ({ meta: [
    { title: "Iniciar sesión — Academia Creativa" },
    { name: "description", content: "Accede a tu cuenta de Academia Creativa para continuar tu aprendizaje." },
    { property: "og:title", content: "Iniciar sesión — Academia Creativa" },
    { property: "og:description", content: "Acceso al espacio personal de aprendizaje de Academia Creativa." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Login,
});
function Login() {
  const { curso } = Route.useSearch();
  return <AuthAccessForm curso={curso} />;
}
