// Plantillas de los emails transaccionales. Funciones puras (sin claves ni red) para poder probarlas.
// Colores del sistema de diseño: marfil #F8F5EF, tinta #252746, coral #F47A67, piedra-700 #6B6A66.

export type Email = { asunto: string; html: string; texto: string };

const escapar = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

const primerNombre = (nombre: string) => nombre.trim().split(/\s+/)[0] || "";

function marco(titulo: string, cuerpo: string, boton?: { texto: string; url: string }) {
  const cta = boton
    ? `<p style="margin:32px 0"><a href="${escapar(boton.url)}" style="display:inline-block;background:#F47A67;color:#252746;font-weight:700;text-decoration:none;padding:14px 28px;border-radius:999px;border:2px solid #252746">${escapar(boton.texto)}</a></p>`
    : "";
  return `<!doctype html><html lang="es"><body style="margin:0;background:#F8F5EF;font-family:Manrope,Arial,sans-serif;color:#252746">
<div style="max-width:560px;margin:0 auto;padding:40px 24px">
<p style="font-family:Fraunces,Georgia,serif;font-size:22px;margin:0 0 32px">Academia Creativa<span style="color:#F47A67">.</span></p>
<div style="background:#FFFFFF;border:2px solid #252746;border-radius:20px;padding:32px">
<h1 style="font-family:Fraunces,Georgia,serif;font-weight:400;font-size:30px;line-height:1.2;margin:0 0 16px">${titulo}</h1>
${cuerpo}${cta}
</div>
<p style="font-size:13px;color:#6B6A66;margin:24px 0 0">Academia Creativa · Cursos de diseño gráfico para aprender haciendo.</p>
</div></body></html>`;
}

const parrafo = (t: string) => `<p style="font-size:16px;line-height:1.6;margin:0 0 16px">${t}</p>`;

export function emailBienvenida(nombre: string, urlCursos: string): Email {
  const n = escapar(primerNombre(nombre));
  const saludo = n ? `Hola, ${n}` : "Hola";
  return {
    asunto: `${saludo}: tu cuaderno de diseño ya está abierto`,
    html: marco(
      `${saludo}, te damos la bienvenida`,
      parrafo(
        "Aquí no venimos a memorizar herramientas: venimos a mancharnos las manos, probar, equivocarnos y encontrar tu forma de diseñar.",
      ) +
        parrafo(
          "Cada curso está pensado como un taller: lecciones cortas, ejercicios reales y un proyecto final que puedes enseñar en tu portfolio.",
        ) +
        parrafo(
          "Empieza por el curso que más te tire. Nosotros ponemos el método; tú, la curiosidad.",
        ),
      { texto: "Explorar los cursos", url: urlCursos },
    ),
    texto: `${saludo}, te damos la bienvenida a Academia Creativa.\n\nAquí venimos a aprender diseño haciendo: lecciones cortas, ejercicios reales y un proyecto final para tu portfolio.\n\nExplora los cursos: ${urlCursos}`,
  };
}

export function emailCompra(
  nombre: string,
  curso: string,
  urlCurso: string,
  urlLeccion: string,
): Email {
  const n = escapar(primerNombre(nombre));
  const c = escapar(curso);
  return {
    asunto: `Ya tienes acceso a «${curso}»`,
    html: marco(
      n ? `${n}, ya puedes empezar` : "Ya puedes empezar",
      parrafo(`Hemos confirmado tu pago y el curso <strong>${c}</strong> ya está en tu panel.`) +
        parrafo(
          `Puedes entrar cuando quieras desde la ficha del curso: <a href="${escapar(urlCurso)}" style="color:#252746">${escapar(urlCurso)}</a>`,
        ) +
        parrafo(
          "Un consejo: reserva un rato fijo a la semana. Media hora constante cunde más que una tarde suelta.",
        ),
      { texto: "Empezar la primera lección", url: urlLeccion },
    ),
    texto: `Hemos confirmado tu pago y ya tienes acceso a «${curso}».\n\nCurso: ${urlCurso}\nPrimera lección: ${urlLeccion}`,
  };
}

export function emailRecordatorio(nombre: string, curso: string, urlLeccion: string): Email {
  const n = escapar(primerNombre(nombre));
  const c = escapar(curso);
  return {
    asunto: `Tu curso «${curso}» te está esperando`,
    html: marco(
      n ? `${n}, ¿retomamos?` : "¿Retomamos?",
      parrafo(
        `Hace más de dos semanas que no pasas por <strong>${c}</strong>. Las ideas también se oxidan si no se usan.`,
      ) +
        parrafo(
          "No hace falta recuperar todo de golpe: una sola lección hoy ya es volver al hilo.",
        ),
      { texto: "Seguir con el curso", url: urlLeccion },
    ),
    texto: `Hace más de dos semanas que no entras en «${curso}». Una lección hoy ya es volver al hilo: ${urlLeccion}`,
  };
}
