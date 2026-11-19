// Capturas de página completa de todas las rutas, en escritorio y móvil.
//
// Uso (con el servidor de desarrollo arrancado):
//   node --env-file=.env.capturas.local scripts/capturas.mjs                  -> docs/capturas/antes/
//   node --env-file=.env.capturas.local scripts/capturas.mjs docs/capturas/despues
//   CAPTURA_RUTAS=/sistema-diseno node scripts/capturas.mjs docs/capturas/sistema-diseno
//
// Variables de entorno (nunca se escriben en el código ni se imprimen):
//   CAPTURA_EMAIL / CAPTURA_PASSWORD               cuenta de alumno
//   CAPTURA_ADMIN_EMAIL / CAPTURA_ADMIN_PASSWORD   cuenta de administración
//   CAPTURA_URL                                    opcional, por defecto http://localhost:8080
// Si falta una cuenta, sus rutas se omiten y se indica al final.
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const BASE = (process.env.CAPTURA_URL || "http://localhost:8080").replace(/\/$/, "");
const SALIDA = path.resolve(process.argv[2] || "docs/capturas/antes");

const CUENTAS = {
  alumno: { email: process.env.CAPTURA_EMAIL, password: process.env.CAPTURA_PASSWORD },
  admin: { email: process.env.CAPTURA_ADMIN_EMAIL, password: process.env.CAPTURA_ADMIN_PASSWORD },
};
const SECRETOS = Object.values(CUENTAS)
  .flatMap((c) => [c.email, c.password])
  .filter(Boolean);

// CAPTURA_RUTAS=/sistema-diseno,/cursos captura solo esas rutas públicas (sin sesión).
const RUTAS_ELEGIDAS = (process.env.CAPTURA_RUTAS || "")
  .split(",")
  .map((r) => r.trim())
  .filter(Boolean)
  .map((ruta, i) => ({
    n: String(i + 1).padStart(2, "0"),
    nombre: ruta.replace(/^\/|\/$/g, "").replace(/[^a-z0-9]+/gi, "-") || "inicio",
    ruta,
  }));

const RUTAS_TODAS = [
  { n: "01", nombre: "landing", ruta: "/" },
  { n: "02", nombre: "catalogo", ruta: "/cursos" },
  { n: "03", nombre: "curso-identidad-visual", ruta: "/cursos/identidad-visual" },
  { n: "04", nombre: "sobre", ruta: "/sobre" },
  { n: "05", nombre: "registro", ruta: "/registro" },
  { n: "06", nombre: "login", ruta: "/login" },
  { n: "07", nombre: "404", ruta: "/ruta-inexistente" },
  { n: "08", nombre: "panel-alumno", ruta: "/alumno", cuenta: "alumno" },
  { n: "09", nombre: "leccion", ruta: "/alumno/leccion?curso=identidad-visual", cuenta: "alumno" },
  { n: "10", nombre: "panel-admin", ruta: "/admin", cuenta: "admin" },
];
const RUTAS = RUTAS_ELEGIDAS.length ? RUTAS_ELEGIDAS : RUTAS_TODAS;

const TAMANOS = {
  desktop: { viewport: { width: 1440, height: 900 } },
  movil: {
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
  },
};

// Ningún mensaje de error puede mostrar credenciales.
const limpiar = (texto) =>
  SECRETOS.reduce((t, s) => t.split(s).join("***"), String(texto)).split("\n")[0];

async function esperarCarga(page) {
  await page.waitForLoadState("networkidle", { timeout: 30000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  // Las rutas protegidas muestran «Comprobando…» mientras validan sesión y matrícula.
  await page
    .waitForFunction(
      () => !/Comprobando tu (acceso|matrícula)/.test(document.body.innerText),
      null,
      { timeout: 30000 },
    )
    .catch(() => {});
  await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(500);
}

async function iniciarSesion(page, { email, password }) {
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  const boton = page.locator('form button[type="submit"]');
  await boton.waitFor({ state: "visible" });
  await page.waitForFunction(
    () => !document.querySelector('form button[type="submit"]')?.disabled,
    null,
    { timeout: 30000 },
  );
  await boton.click();
  await page.waitForURL(/\/(alumno|admin)(\/|\?|$)/, { timeout: 30000 });
}

async function main() {
  await mkdir(SALIDA, { recursive: true });
  const browser = await chromium.launch();
  const generadas = [];
  const fallos = [];
  const omitidas = new Set();

  try {
    for (const [tamano, opciones] of Object.entries(TAMANOS)) {
      // Un contexto por cuenta: sesiones aisladas, sin compartir almacenamiento.
      for (const cuenta of [undefined, "alumno", "admin"]) {
        const rutas = RUTAS.filter((r) => r.cuenta === cuenta);
        if (cuenta && (!CUENTAS[cuenta].email || !CUENTAS[cuenta].password)) {
          rutas.forEach((r) =>
            omitidas.add(`${r.n}-${r.nombre} (faltan credenciales de ${cuenta})`),
          );
          continue;
        }
        const context = await browser.newContext({ ...opciones, locale: "es-ES" });
        const page = await context.newPage();
        try {
          if (cuenta) {
            try {
              await iniciarSesion(page, CUENTAS[cuenta]);
            } catch (error) {
              rutas.forEach((r) =>
                fallos.push(
                  `${r.n}-${r.nombre}-${tamano}: no se pudo iniciar sesión como ${cuenta} (${limpiar(error.message)})`,
                ),
              );
              continue;
            }
          }
          for (const r of rutas) {
            const archivo = `${r.n}-${r.nombre}-${tamano}.png`;
            try {
              const respuesta = await page.goto(`${BASE}${r.ruta}`, {
                waitUntil: "load",
                timeout: 30000,
              });
              await esperarCarga(page);
              await page.screenshot({
                path: path.join(SALIDA, archivo),
                fullPage: true,
                animations: "disabled",
              });
              const estado = respuesta?.status() ?? "-";
              generadas.push(`${archivo}  (HTTP ${estado}, ${new URL(page.url()).pathname})`);
            } catch (error) {
              fallos.push(`${archivo}: ${limpiar(error.message)}`);
            }
          }
        } finally {
          await context.close();
        }
      }
    }
  } finally {
    await browser.close();
  }

  console.log(`Carpeta: ${SALIDA}`);
  console.log(`\nCapturas generadas (${generadas.length}):`);
  generadas.forEach((g) => console.log(`  ${g}`));
  if (omitidas.size) {
    console.log("\nRutas omitidas:");
    omitidas.forEach((o) => console.log(`  ${o}`));
  }
  if (fallos.length) {
    console.log("\nFallos:");
    fallos.forEach((f) => console.log(`  ${f}`));
    process.exitCode = 1;
  }
}

await main();
