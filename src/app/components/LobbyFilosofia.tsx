"use client";

import { useState } from "react";

interface LobbyFilosofiaProps {
  onSelectN1: () => void;
  onVolverAsignaturas?: () => void;
}

type ArbolId = "n1" | "n2" | "n3";

const ARBOLES: Record<
  ArbolId,
  {
    id: ArbolId;
    nivel: string;
    titulo: string;
    subtitulo: string;
    estado: "disponible" | "preparacion";
    src: string;
    // Posición y tamaño del árbol sobre el claro (anclado por la base de sus raíces)
    style: {
      left: string;
      bottom: string;
      width: string;
      zIndex: number;
    };
    // Punto de anclaje de la cámara y del escalado en hover (raíces/base)
    origin: string;
    // Zoom y desplazamiento suave de la cámara al hacer clic
    zoomTransform: string;
    // Filtro atmosférico en reposo (N2 y N3 más lejanos)
    filterRest: string;
  }
> = {
  n3: {
    id: "n3",
    nivel: "Nivel 3",
    titulo: "Roble Ancestral",
    subtitulo: "PDFs, fuentes primarias y debate profundo",
    estado: "preparacion",
    src: "/imagenes/lobby-n3.webp",
    style: { left: "60%", bottom: "32%", width: "33%", zIndex: 10 },
    origin: "50% 88%",
    zoomTransform: "scale(1.8) translate3d(-24%, 12%, 0)",
    filterRest: "saturate(0.55) brightness(0.72) blur(1px)",
  },
  n2: {
    id: "n2",
    nivel: "Nivel 2",
    titulo: "Sendero Intermedio",
    subtitulo: "Textos guiados y ejercicios escalonados",
    estado: "preparacion",
    src: "/imagenes/lobby-n2.webp",
    style: { left: "7%", bottom: "24%", width: "28%", zIndex: 15 },
    origin: "50% 88%",
    zoomTransform: "scale(1.75) translate3d(26%, 6%, 0)",
    filterRest: "saturate(0.55) brightness(0.72) blur(1px)",
  },
  n1: {
    id: "n1",
    nivel: "Nivel 1",
    titulo: "Árbol Maestro",
    subtitulo: "45 nodos · Entrada amigable e intuitiva",
    estado: "disponible",
    src: "/imagenes/lobby-n1.webp",
    style: { left: "34%", bottom: "11%", width: "32%", zIndex: 20 },
    origin: "50% 88%",
    zoomTransform: "scale(1.65) translate3d(0%, -6%, 0)",
    filterRest: "saturate(1) brightness(1) blur(0px)",
  },
};

export default function LobbyFilosofia({
  onSelectN1,
  onVolverAsignaturas,
}: LobbyFilosofiaProps) {
  const [hovered, setHovered] = useState<ArbolId | null>(null);
  const [focused, setFocused] = useState<ArbolId | null>(null);

  const handleClickArbol = (id: ArbolId) => {
    setFocused(id);
    if (id === "n1") {
      window.setTimeout(() => {
        onSelectN1();
      }, 950);
    }
  };

  const handleVolverClaro = () => {
    setFocused(null);
    setHovered(null);
  };

  const arbolActivo = focused ? ARBOLES[focused] : null;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#16100a] text-[#f5e7c8] select-none">
      {/* Botón discreto para volver a Asignaturas */}
      {onVolverAsignaturas && !focused && (
        <button
          onClick={onVolverAsignaturas}
          className="absolute left-5 top-5 z-40 rounded-full border border-[#d4af37]/40 bg-[#1d140c]/75 px-4 py-2 text-sm font-medium text-[#f2dfba] backdrop-blur-md transition hover:border-[#f0cb67] hover:bg-[#2a1d11]/90"
        >
          ← Asignaturas
        </button>
      )}

      {/* Escenario 2.5D con cámara en perspectiva */}
      <div
        className="relative h-full w-full"
        style={{ perspective: "1200px" }}
      >
        <div
          className="relative h-full w-full transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
          style={{
            transformOrigin:
              focused === "n1"
                ? "50% 68%"
                : focused === "n2"
                ? "21% 58%"
                : focused === "n3"
                ? "76% 48%"
                : "50% 60%",
            transform: arbolActivo
              ? arbolActivo.zoomTransform
              : "scale(1) translate3d(0, 0, 0)",
          }}
        >
          {/* Capa 0: Fondo del claro vacío en alta resolución */}
          <img
            src="/imagenes/lobby-fondo.webp"
            alt="Claro del bosque de Filosofía"
            className="h-full w-full object-cover object-center"
            draggable={false}
          />

          {/* Viñeta sutil para integrar bordes café-dorados */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_48%,rgba(16,10,5,0.62)_100%)]" />

          {/* Capas 1-3: Árboles independientes con transparencia */}
          {(["n3", "n2", "n1"] as ArbolId[]).map((id) => {
            const arbol = ARBOLES[id];
            const isHovered = hovered === id && !focused;
            const isFocused = focused === id;
            const activo = isHovered || isFocused;
            const atenuado =
              (hovered !== null && hovered !== id && !focused) ||
              (focused !== null && focused !== id);

            return (
              <div
                key={id}
                className="absolute transition-all duration-500 ease-out"
                style={{
                  left: arbol.style.left,
                  bottom: arbol.style.bottom,
                  width: arbol.style.width,
                  zIndex: activo ? 30 : arbol.style.zIndex,
                  transformOrigin: arbol.origin,
                  transform: isHovered ? "scale(1.07)" : "scale(1)",
                  opacity: atenuado ? 0.65 : 1,
                }}
              >
                {/* Sombra suave de contacto en el suelo (sienta el tronco en el pasto) */}
                <div
                  className="pointer-events-none absolute inset-x-[12%] bottom-[2%] h-[16%] rounded-full"
                  style={{
                    background:
                      "radial-gradient(ellipse at center, rgba(10,6,2,0.72) 0%, rgba(10,6,2,0.32) 50%, transparent 78%)",
                    filter: "blur(6px)",
                  }}
                />

                {/* Halo cálido en las raíces al pasar el mouse o enfocar */}
                <div
                  className="pointer-events-none absolute inset-x-[8%] bottom-[0%] h-[22%] rounded-full transition-all duration-500"
                  style={{
                    opacity: activo ? 0.95 : id === "n1" ? 0.45 : 0,
                    transform: activo ? "scale(1.12)" : "scale(0.92)",
                    background:
                      "radial-gradient(ellipse at center, rgba(255,214,102,0.75) 0%, rgba(212,160,55,0.28) 45%, transparent 72%)",
                    filter: "blur(10px)",
                  }}
                />

                {/* Botón e imagen nítida del árbol */}
                <button
                  type="button"
                  aria-label={`${arbol.nivel}: ${arbol.titulo}`}
                  disabled={focused !== null}
                  onMouseEnter={() => setHovered(id)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(id)}
                  onBlur={() => setHovered(null)}
                  onClick={() => handleClickArbol(id)}
                  className="relative block w-full cursor-pointer border-0 bg-transparent p-0 outline-none disabled:cursor-default"
                >
                  <img
                    src={arbol.src}
                    alt={`${arbol.nivel} - ${arbol.titulo}`}
                    draggable={false}
                    className="block h-auto w-full transition-all duration-500"
                    style={{
                      filter: activo
                        ? "saturate(1.12) brightness(1.08) blur(0px) drop-shadow(0 0 24px rgba(255,212,102,0.45))"
                        : arbol.filterRest,
                    }}
                  />

                  {/* Etiqueta flotante al hacer hover */}
                  <div
                    className={`pointer-events-none absolute left-1/2 top-[6%] -translate-x-1/2 whitespace-nowrap rounded-full border border-[#d4af37]/50 bg-[#1a120b]/88 px-3.5 py-1.5 text-center shadow-xl backdrop-blur-md transition-all duration-300 ${
                      isHovered
                        ? "translate-y-0 opacity-100"
                        : "translate-y-2 opacity-0"
                    }`}
                  >
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#f3cf6d]">
                      {arbol.nivel}
                      {arbol.estado === "preparacion" && " · En preparación"}
                    </div>
                    <div className="text-sm font-medium text-[#f9eed6]">
                      {arbol.titulo}
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Ficha limpia cuando la cámara enfoca N2 o N3 */}
      {arbolActivo && arbolActivo.estado === "preparacion" && (
        <div className="absolute inset-x-0 bottom-8 z-40 flex justify-center px-4">
          <div className="w-full max-w-md rounded-2xl border border-[#d4af37]/50 bg-[#1a120b]/88 p-6 text-center shadow-2xl backdrop-blur-md">
            <span className="inline-block rounded-full border border-[#d4af37]/40 bg-[#d4af37]/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#f3cf6d]">
              {arbolActivo.nivel} · En preparación
            </span>
            <h2 className="mt-3 text-2xl font-bold text-[#faf0d7]">
              {arbolActivo.titulo}
            </h2>
            <p className="mt-2 text-sm text-[#e5d2ad]/90">
              {arbolActivo.subtitulo}. Próximamente incluirá PDFs, textos largos
              y ejercicios escalonados.
            </p>
            <button
              type="button"
              onClick={handleVolverClaro}
              className="mt-5 rounded-full border border-[#e3be5d] bg-[#d4af37]/20 px-6 py-2.5 text-sm font-semibold text-[#fae7b5] transition hover:bg-[#d4af37]/35"
            >
              Volver al claro
            </button>
          </div>
        </div>
      )}
    </div>
  );
}