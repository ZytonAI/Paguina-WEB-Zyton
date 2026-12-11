import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// Imagen individual de la ruleta de palomas (public/ruleta-palomas/).
// Se dibuja en el servidor porque Safari bloquea leer el canvas en el navegador.

// Misma estructura que CARAS y ANULADOS en public/ruleta-palomas/index.html
// (el lado corto empieza en 1 y el largo en 36)
const CARAS = [
  { nombre: "Lado corto", cols: 5, filas: 7 },
  { nombre: "Lado largo", cols: 6, filas: 7 },
];
const TOTAL = CARAS.reduce((a, c) => a + c.cols * c.filas, 0);
// Cajones que no se sortean
const ANULADOS = new Set<number>([36, 42, 48, 54, 60, 66, 72]); // 11/12/2026: se bloquea la primera columna del lado largo

// Colores del escudo del club
const NAVY = "#0f2557";
const ORO = "#c9a24a";
const ORO_CLARO = "#e8cd85";
const ORO_OSC = "#9c7a2c";

const W = 1080;
const H = 1350;
const M = 70;

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const nombre = (q.get("n") || "Socio").slice(0, 60);
  const palomas = Math.max(0, Math.min(99999, parseInt(q.get("p") || "0", 10) || 0));
  const fecha = (q.get("f") || "").slice(0, 40);
  const categoria = (q.get("cat") || "").slice(0, 30);
  const color = /^[0-9a-fA-F]{6}$/.test(q.get("col") || "") ? `#${q.get("col")}` : "#1d4ed8";
  const cajones = [...new Set((q.get("c") || "").split(",").map((x) => parseInt(x, 10)))]
    .filter((n) => n >= 1 && n <= TOTAL && !ANULADOS.has(n))
    .sort((a, b) => a - b);

  const [medium, black, logo] = await Promise.all([
    readFile(join(process.cwd(), "assets/fuentes/Geist-Medium.ttf")),
    readFile(join(process.cwd(), "assets/fuentes/Geist-Black.ttf")),
    readFile(join(process.cwd(), "assets/logo-club.png")),
  ]);
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  // Fichas: el tamano se ajusta a cuantos cajones tenga
  const areaW = W - 2 * M;
  const areaH = 280;
  const gap = 16;
  let t = 150;
  let porFila = 1;
  for (; t > 40; t -= 4) {
    porFila = Math.max(1, Math.floor((areaW + gap) / (t + gap)));
    if (Math.ceil(cajones.length / porFila) * (t + gap) - gap <= areaH) break;
  }

  // Mapa del camion: misma celda para las dos caras
  const mapaY = 760;
  const sep = 40;
  const colsTot = CARAS.reduce((a, c) => a + c.cols, 0);
  const filasMax = Math.max(...CARAS.map((c) => c.filas));
  const cel = Math.floor(Math.min((areaW - sep * (CARAS.length - 1)) / colsTot, (H - mapaY - 80 - 44) / filasMax));
  const mios = new Set(cajones);
  const tamNombre = nombre.length <= 14 ? 88 : nombre.length <= 22 ? 70 : 54;

  let desde = 1;
  const caras = CARAS.map((c) => {
    const inicio = desde;
    desde += c.cols * c.filas;
    return { ...c, inicio };
  });

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: `linear-gradient(180deg, ${NAVY} 0%, #081633 100%)`,
          color: "#fff",
          fontFamily: "Geist",
          position: "relative",
        }}
      >
        <div style={{ height: 14, width: "100%", background: `linear-gradient(90deg, ${ORO_OSC}, ${ORO_CLARO}, ${ORO_OSC})`, display: "flex" }} />
        <img
          src={logoSrc}
          width={170}
          height={170}
          style={{ position: "absolute", top: 46, right: M, borderRadius: 85, border: `4px solid ${ORO}` }}
        />
        <div style={{ display: "flex", flexDirection: "column", padding: `50px ${M}px 0` }}>
          <div style={{ fontSize: 26, fontWeight: 500, color: ORO_CLARO, letterSpacing: 3 }}>ASOCIACIÓN DE AMIGOS COLOMBÓFILOS</div>
          <div style={{ fontSize: 24, fontWeight: 500, color: "rgba(255,255,255,.6)", letterSpacing: 1, marginTop: 14 }}>
            {`SORTEO DE CAJONES  ·  ${fecha.toUpperCase()}`}
          </div>
          {/* La categoria va grande: cada categoria se sortea aparte y las imagenes no se deben confundir */}
          <div style={{ display: "flex", marginTop: 12 }}>
            <div
              style={{
                display: "flex",
                background: `linear-gradient(90deg, ${ORO_CLARO}, ${ORO})`,
                color: NAVY,
                fontSize: 34,
                fontWeight: 900,
                padding: "6px 22px",
                borderRadius: 999,
                letterSpacing: 1,
                maxWidth: W - 2 * M - 220,
              }}
            >
              {`CATEGORÍA ${categoria.toUpperCase()}`}
            </div>
          </div>

          <div style={{ display: "flex", marginTop: 40, alignItems: "stretch" }}>
            <div style={{ width: 12, background: color, borderRadius: 6, display: "flex" }} />
            <div style={{ display: "flex", flexDirection: "column", marginLeft: 28, maxWidth: W - 2 * M - 250 }}>
              <div style={{ fontSize: tamNombre, fontWeight: 900, lineHeight: 1.05 }}>{nombre}</div>
              <div style={{ fontSize: 32, fontWeight: 500, color: "rgba(255,255,255,.7)", marginTop: 10 }}>
                {`${palomas} palomas  ·  ${cajones.length} ${cajones.length === 1 ? "cajón" : "cajones"}`}
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            top: 440,
            left: M,
            width: areaW,
            height: areaH,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            alignContent: "center",
            gap,
          }}
        >
          {cajones.map((n) => (
            <div
              key={n}
              style={{
                width: t,
                height: t,
                borderRadius: t * 0.18,
                background: color,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: Math.round(t * 0.46),
                fontWeight: 900,
              }}
            >
              {String(n)}
            </div>
          ))}
        </div>

        <div style={{ position: "absolute", top: mapaY, left: M, width: areaW, display: "flex", justifyContent: "center", gap: sep }}>
          {caras.map((c) => (
            <div key={c.nombre} style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 26, fontWeight: 500, color: ORO_CLARO, marginBottom: 12, letterSpacing: 2 }}>{c.nombre.toUpperCase()}</div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  border: `3px solid ${ORO}`,
                  borderRadius: 10,
                  padding: 4,
                }}
              >
                {Array.from({ length: c.filas }, (_, f) => (
                  <div key={f} style={{ display: "flex" }}>
                    {Array.from({ length: c.cols }, (_, k) => {
                      const n = c.inicio + f * c.cols + k;
                      const mio = mios.has(n);
                      const fuera = ANULADOS.has(n);
                      return (
                        <div key={n} style={{ width: cel, height: cel, padding: 3, display: "flex" }}>
                          <div
                            style={{
                              flex: 1,
                              borderRadius: 6,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: Math.round(cel * 0.36),
                              fontWeight: mio ? 900 : 500,
                              background: mio ? color : "transparent",
                              border: mio ? "none" : fuera ? "2px dashed rgba(255,255,255,.12)" : "2px solid rgba(255,255,255,.18)",
                              color: mio ? "#fff" : fuera ? "rgba(255,255,255,.15)" : "rgba(255,255,255,.35)",
                            }}
                          >
                            {fuera ? "—" : String(n)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            position: "absolute",
            bottom: 34,
            width: "100%",
            display: "flex",
            justifyContent: "center",
            fontSize: 24,
            fontWeight: 500,
            color: "rgba(232,205,133,.6)",
          }}
        >
          Sorteo Cajas Camión  ·  Bogotá - Colombia
        </div>
      </div>
    ),
    {
      width: W,
      height: H,
      fonts: [
        { name: "Geist", data: medium, weight: 500, style: "normal" },
        { name: "Geist", data: black, weight: 900, style: "normal" },
      ],
      headers: {
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Robots-Tag": "noindex, nofollow",
      },
    },
  );
}
