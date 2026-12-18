"use client";

import React, { useEffect, useState, useMemo } from "react";
import {
  ReactFlow,
  Controls,
  MiniMap,
  type Node,
  type Edge,
  Handle,
  Position,
} from "@xyflow/react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ChevronDown,
  ChevronUp,
  Lock,
  Check,
  Link2,
  X,
  ArrowLeft,
  ExternalLink,
  RotateCcw,
  Plus,
  BookOpen,
  Brain,
  Compass,
  Eye,
  Flame,
  FlaskConical,
  GitBranch,
  HelpCircle,
  Landmark,
  Lightbulb,
  Scale,
  ScrollText,
  Sparkles,
  Sun,
  type LucideIcon,
} from "lucide-react";
import LobbyFilosofia from "./components/LobbyFilosofia";

interface NodoCurso {
  id: string;
  titulo: string;
  rama: string;
  nivel: number;
  prerequisitos: string[];
  fuentes_base: string[];
  estado_auditoria: string;
  observaciones_auditor: string[];
  fuente_url: string;
  caracteres_fuente: number;
  contenido_markdown: string;
}

interface CursoData {
  curso_id: string;
  titulo: string;
  nodos: NodoCurso[];
}

interface NodoCursoTanda1 {
  id: string;
  titulo: string;
  nivel: string;
  estado_auditoria: string;
  observaciones_auditor: string;
  fuentes_url: string[];
  caracteres_fuente: number;
  contenido_md: string;
}

interface CursoTanda1Data {
  nodos: NodoCursoTanda1[];
}

interface NodoMaestro {
  id: string;
  titulo: string;
  rama: string;
  nivel?: number;
  tamano: "XL" | "L" | "S";
  posicion: { x: number; y: number };
  prerequisitos: string[];
  conexiones_secundarias: string[];
  niveles_disponibles: string[];
  legacy_ids: string[];
  estado_contenido_n1: string;
  fuentes_verificadas?: string[];
  fuentes_sugeridas?: string[];
}

interface GrafoData {
  titulo: string;
  ramas: { id: string; nombre: string; color: string }[];
  nodos: NodoMaestro[];
}

interface NodoArbolData extends Record<string, unknown> {
  nodo: NodoMaestro;
  colorRama: string;
  alAbrir: () => void;
}

type NodoArbolFlow = Node<NodoArbolData, "medallon">;

/* ---------------- PASO 1: DICCIONARIO DE ÍCONOS LUCIDE ---------------- */
const ICONO_POR_RAMA: Record<string, LucideIcon> = {
  tronco: Landmark,
  epistemologia: FlaskConical,
  etica: Compass,
  politica: Scale,
  ser_mente: Brain,
  existencia: Flame,
  estetica: Sparkles,
};

function obtenerIconoNodo(nodo: NodoMaestro): LucideIcon {
  const t = nodo.titulo.toLowerCase();

  if (t.includes("popper") || t.includes("kuhn") || t.includes("ciencia") || t.includes("paradigma")) {
    return FlaskConical;
  }
  if (t.includes("conocimiento") || t.includes("escepticismo") || t.includes("razón")) {
    return Lightbulb;
  }
  if (t.includes("kant") || t.includes("hegel") || t.includes("dialéctica")) {
    return GitBranch;
  }
  if (t.includes("descartes") || t.includes("duda") || t.includes("edad media")) {
    return ScrollText;
  }
  if (t.includes("mente") || t.includes("habitación china") || t.includes("conciencia") || t.includes("identidad")) {
    return Brain;
  }
  if (t.includes("lenguaje") || t.includes("wittgenstein") || t.includes("ontología")) {
    return BookOpen;
  }
  if (t.includes("marx") || t.includes("poder") || t.includes("justicia") || t.includes("maquiavelo") || t.includes("contrato")) {
    return Scale;
  }
  if (t.includes("arendt") || t.includes("totalitarismo") || t.includes("foucault") || t.includes("biopoder")) {
    return Eye;
  }
  if (t.includes("existencia") || t.includes("nietzsche") || t.includes("schopenhauer") || t.includes("camus") || t.includes("kierkegaard") || t.includes("heidegger")) {
    return Flame;
  }
  if (t.includes("ética") || t.includes("moral") || t.includes("bien") || t.includes("epicuro") || t.includes("estoicismo")) {
    return Compass;
  }
  if (t.includes("spinoza") || t.includes("naturaleza") || t.includes("libertad")) {
    return Sun;
  }
  if (t.includes("estética") || t.includes("belleza") || t.includes("sublime")) {
    return Sparkles;
  }

  return ICONO_POR_RAMA[nodo.rama] || HelpCircle;
}

/* ---------------- PASO 2: TÍTULO CORTO Y CLARO ---------------- */
function obtenerTituloCorto(titulo: string): string {
  const sinSubtitulo = titulo.includes(":") ? titulo.split(":")[0] : titulo;
  const limpio = sinSubtitulo.replace(/\s*\([^)]*\)/g, "").trim();

  if (limpio.length <= 28) return limpio;
  return `${limpio.slice(0, 26).trim()}…`;
}

const ASIGNATURAS = [
  {
    id: "filosofia",
    nombre: "Filosofía",
    subtitulo: "45 nodos · Nivel 1",
    activa: true,
    gradiente: "from-[#d9c3a0] via-[#b89566] to-[#6e4c2a]",
    texto: "text-[#2c1a0b]",
    detalle: "El árbol de la razón, la ética y el ser.",
    simbolo: "Φ",
    imagen: "/imagenes/asignatura-filosofia.jpg",
  },
  {
    id: "fisica",
    nombre: "Física",
    subtitulo: "Próximamente",
    activa: false,
    gradiente: "from-[#2d3748] via-[#4a5568] to-[#9b2c2c]",
    texto: "text-stone-100",
    detalle: "Energía, materia y el cosmos en erupción.",
    simbolo: "🌋",
    imagen: "/imagenes/asignatura-fisica.jpg",
  },
  {
    id: "biologia",
    nombre: "Biología",
    subtitulo: "Próximamente",
    activa: false,
    gradiente: "from-[#d4e7d4] via-[#6fa072] to-[#234d2c]",
    texto: "text-[#0f2414]",
    detalle: "Redes vivas, hongos y ramificaciones.",
    simbolo: "🍄",
    imagen: "/imagenes/asignatura-biologia.jpg",
  },
  {
    id: "matematicas",
    nombre: "Matemáticas",
    subtitulo: "Próximamente",
    activa: false,
    gradiente: "from-[#f5ecd7] via-[#d7be82] to-[#7a5d22]",
    texto: "text-[#2c1f08]",
    detalle: "Proporciones áureas y espirales eternas.",
    simbolo: "🌀",
    imagen: "/imagenes/asignatura-matematicas.jpg",
  },
  {
    id: "quimica",
    nombre: "Química",
    subtitulo: "Próximamente",
    activa: false,
    gradiente: "from-[#e2e8f0] via-[#7aa2b8] to-[#1f4259]",
    texto: "text-[#0d1f2b]",
    detalle: "Transformación de los elementos.",
    simbolo: "⚗️",
    imagen: "/imagenes/asignatura-quimica.jpg",
  },
  {
    id: "politica",
    nombre: "Política",
    subtitulo: "Próximamente",
    activa: false,
    gradiente: "from-[#e9d8d5] via-[#9c5a52] to-[#4a1c17]",
    texto: "text-[#260d0b]",
    detalle: "Poder, leyes y arquitectura social.",
    simbolo: "🏛️",
    imagen: "/imagenes/asignatura-politica.jpg",
  },
];

function MedallonNodo({ data }: { data: NodoArbolData }) {
  const { nodo, colorRama, alAbrir } = data;
  const Icono = obtenerIconoNodo(nodo);
  const tituloCorto = obtenerTituloCorto(nodo.titulo);

  const medidas = {
    XL: { medallon: "h-24 w-24 border-[5px]", icono: "h-10 w-10", titulo: "text-[13px]" },
    L: { medallon: "h-[4.75rem] w-[4.75rem] border-[3.5px]", icono: "h-8 w-8", titulo: "text-[12px]" },
    S: { medallon: "h-14 w-14 border-[2.5px]", icono: "h-6 w-6", titulo: "text-[11px]" },
  }[nodo.tamano];

  return (
    <div className="flex w-[174px] select-none flex-col items-center text-center">
      <Handle
        type="target"
        position={Position.Bottom}
        className="!h-2 !w-2 !border-[#f4e7cb] !bg-[#6b5035]"
      />
      <button
        type="button"
        onClick={alAbrir}
        title={nodo.titulo}
        aria-label={`Abrir ${nodo.titulo}`}
        className="group flex flex-col items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e6c999]"
      >
        <span
          className={`flex items-center justify-center rounded-full bg-[#2b1c10]/95 text-[#f6e8c8] shadow-[0_8px_22px_rgba(0,0,0,0.45)] transition-all duration-200 group-hover:scale-105 group-hover:bg-[#3a2616] ${medidas.medallon}`}
          style={{
            borderColor: nodo.tamano === "XL" ? "#d4af37" : colorRama,
            boxShadow: `0 0 18px ${colorRama}33, 0 8px 20px rgba(0,0,0,0.45)`,
          }}
        >
          <Icono
            className={`${medidas.icono} stroke-[1.7] transition-transform duration-200 group-hover:scale-110`}
            style={{ color: nodo.tamano === "XL" ? "#f4d36e" : colorRama }}
          />
        </span>

        <span className="mt-2.5 w-full rounded-lg border border-[#b49060]/45 bg-[#22160c]/92 px-2.5 py-1.5 shadow-lg backdrop-blur-xs transition-colors group-hover:border-[#d4af37]/80">
          <span
            className={`block font-semibold leading-snug text-[#fbf3e4] ${medidas.titulo}`}
            style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
          >
            {tituloCorto}
          </span>
          <span
            className="mt-0.5 block truncate text-[9px] font-medium uppercase tracking-[0.12em] opacity-85"
            style={{ color: colorRama }}
          >
            {nodo.rama.replaceAll("_", " ")}
          </span>
        </span>
      </button>
      <Handle
        type="source"
        position={Position.Top}
        className="!h-2 !w-2 !border-[#f4e7cb] !bg-[#6b5035]"
      />
    </div>
  );
}

const nodeTypes = { medallon: MedallonNodo };

export default function Home() {
  const [curso, setCurso] = useState<CursoData | null>(null);
  const [cursoTanda1, setCursoTanda1] = useState<CursoTanda1Data | null>(null);
  const [cursoTanda2, setCursoTanda2] = useState<CursoTanda1Data | null>(null);
  const [grafo, setGrafo] = useState<GrafoData | null>(null);
  const [vista, setVista] = useState<"portada" | "menu" | "lobby-filosofia" | "filosofia">("portada");
  const [completados, setCompletados] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const guardado = window.localStorage.getItem("tutor_filosofia_completados");
      const valores: unknown = guardado ? JSON.parse(guardado) : [];
      return Array.isArray(valores) ? valores.filter((valor): valor is string => typeof valor === "string") : [];
    } catch {
      return [];
    }
  });
  const [nodoActivo, setNodoActivo] = useState<NodoMaestro | null>(null);
  const [leccionSeleccionadaId, setLeccionSeleccionadaId] = useState("");
  const [mostrarAuditoria, setMostrarAuditoria] = useState(false);
  const [mostrarPuentes, setMostrarPuentes] = useState(false);

  useEffect(() => {
    fetch("/datos/curso_filosofia_n1.json")
      .then((r) => r.json())
      .then((d: CursoData) => setCurso(d))
      .catch((err) => console.error("Error cargando curso_filosofia_n1.json:", err));

    fetch("/datos/curso_filosofia_v2_tanda1.json")
      .then((r) => r.json())
      .then((d: CursoTanda1Data) => setCursoTanda1(d))
      .catch((err) => console.error("Error cargando curso_filosofia_v2_tanda1.json:", err));

    fetch("/datos/curso_filosofia_v2_tanda2.json")
      .then((r) => r.json())
      .then((d: CursoTanda1Data) => setCursoTanda2(d))
      .catch((err) => console.error("Error cargando curso_filosofia_v2_tanda2.json:", err));

    fetch("/datos/grafo_filosofia_v2.json")
      .then((r) => r.json())
      .then((d: GrafoData) => setGrafo(d))
      .catch((err) => console.error("Error cargando grafo_filosofia_v2.json:", err));
  }, []);

  const alternarCompletado = (id: string) => {
    setCompletados((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      localStorage.setItem("tutor_filosofia_completados", JSON.stringify(next));
      return next;
    });
  };

  const reiniciarProgreso = () => {
    setCompletados([]);
    localStorage.removeItem("tutor_filosofia_completados");
  };

  const { flowNodes, flowEdges } = useMemo(() => {
    if (!grafo) return { flowNodes: [] as NodoArbolFlow[], flowEdges: [] as Edge[] };

    const ids = new Set(grafo.nodos.map((n) => n.id));
    const nodes: NodoArbolFlow[] = [];
    const edges: Edge[] = [];

    grafo.nodos.forEach((nodo) => {
      nodes.push({
        id: nodo.id,
        type: "medallon",
        position: nodo.posicion,
        data: {
          nodo,
          colorRama: grafo.ramas.find((rama) => rama.id === nodo.rama)?.color || "#8c6438",
          alAbrir: () => {
            setNodoActivo(nodo);
            setLeccionSeleccionadaId(nodo.legacy_ids[0] || "");
            setMostrarAuditoria(false);
          },
        },
      });

      nodo.prerequisitos.filter((id) => ids.has(id)).forEach((prerequisito) => {
        edges.push({
          id: `prerequisito:${prerequisito}->${nodo.id}`,
          source: prerequisito,
          target: nodo.id,
          type: "default",
          style: { stroke: "#765b39", strokeWidth: 1.8, opacity: 0.72 },
          interactionWidth: 12,
        });
      });

      if (mostrarPuentes) {
        nodo.conexiones_secundarias.filter((id) => ids.has(id)).forEach((conectado) => {
          edges.push({
            id: `puente:${nodo.id}->${conectado}`,
            source: nodo.id,
            target: conectado,
            type: "default",
            style: { stroke: "#71816b", strokeWidth: 1.5, strokeDasharray: "4 7", opacity: 0.68 },
            interactionWidth: 12,
          });
        });
      }
    });

    return { flowNodes: nodes, flowEdges: edges };
  }, [grafo, mostrarPuentes]);

  /* Prioridad de carga: 1° tanda2 -> 2° tanda1 -> 3° curso_filosofia_n1.json -> Próximamente */
  const leccionesNodo: NodoCurso[] = nodoActivo
    ? (() => {
        const leccionTanda2 = cursoTanda2?.nodos.find((leccion) => leccion.id === nodoActivo.id);
        if (leccionTanda2) {
          return [{
            id: leccionTanda2.id,
            titulo: leccionTanda2.titulo,
            rama: nodoActivo.rama,
            nivel: Number(leccionTanda2.nivel.replace("N", "")) || 1,
            prerequisitos: [],
            fuentes_base: leccionTanda2.fuentes_url,
            estado_auditoria: leccionTanda2.estado_auditoria,
            observaciones_auditor: [leccionTanda2.observaciones_auditor],
            fuente_url: leccionTanda2.fuentes_url[0] || "",
            caracteres_fuente: leccionTanda2.caracteres_fuente,
            contenido_markdown: leccionTanda2.contenido_md,
          }];
        }

        const leccionTanda1 = cursoTanda1?.nodos.find((leccion) => leccion.id === nodoActivo.id);
        if (leccionTanda1) {
          return [{
            id: leccionTanda1.id,
            titulo: leccionTanda1.titulo,
            rama: nodoActivo.rama,
            nivel: Number(leccionTanda1.nivel.replace("N", "")) || 1,
            prerequisitos: [],
            fuentes_base: leccionTanda1.fuentes_url,
            estado_auditoria: leccionTanda1.estado_auditoria,
            observaciones_auditor: [leccionTanda1.observaciones_auditor],
            fuente_url: leccionTanda1.fuentes_url[0] || "",
            caracteres_fuente: leccionTanda1.caracteres_fuente,
            contenido_markdown: leccionTanda1.contenido_md,
          }];
        }

        return nodoActivo.legacy_ids
          .map((id) => curso?.nodos.find((nodo) => nodo.id === id))
          .filter((nodo): nodo is NodoCurso => nodo !== undefined);
      })()
    : [];

  const leccionActiva =
    leccionesNodo.find((leccion) => leccion.id === leccionSeleccionadaId) || leccionesNodo[0];
  const ramaActiva = nodoActivo
    ? grafo?.ramas.find((rama) => rama.id === nodoActivo.rama)?.nombre || nodoActivo.rama
    : "";

  const nodosConLeccionActiva = grafo?.nodos.filter((nodo) =>
    cursoTanda2?.nodos.some((leccion) => leccion.id === nodo.id) ||
    cursoTanda1?.nodos.some((leccion) => leccion.id === nodo.id) ||
    nodo.legacy_ids.some((id) => curso?.nodos.some((leccion) => leccion.id === id)),
  ).length || 0;

  const totalLeccionesDisponibles =
    (curso?.nodos.length || 15) +
    (cursoTanda1?.nodos.length || 8) +
    (cursoTanda2?.nodos.length || 8);

  /* ---------------- PANTALLA 1: PORTADA CÓSMICA ---------------- */
  if (vista === "portada") {
    return (
      <div
        className="relative min-h-screen w-full flex flex-col justify-between items-center overflow-hidden bg-[#05080f] bg-cover bg-center"
        style={{
          backgroundImage:
            "radial-gradient(circle at 52% 48%, rgba(82,126,178,0.18) 0%, rgba(5,8,15,0.65) 55%, #020408 100%), url('/imagenes/pale-blue-dot.jpg')",
        }}
      >
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center z-10">
          <p
            className="capitular max-w-2xl text-3xl sm:text-5xl md:text-6xl font-medium tracking-wide text-[#f7f2e8] drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)] leading-snug"
            style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
          >
            Achica tizque, ¿auh canin?
          </p>
        </div>

        <button
          onClick={() => setVista("menu")}
          aria-label="Continuar"
          className="z-10 mb-12 p-3 rounded-full text-[#f7f2e8]/75 hover:text-[#f7f2e8] hover:scale-125 hover:bg-white/10 transition-all duration-300 animate-bounce"
        >
          <ChevronDown className="w-8 h-8 stroke-[1.5]" />
        </button>
      </div>
    );
  }

  /* ---------------- PANTALLA 2: MENÚ ESTILO APPLE / ROLEX ---------------- */
  if (vista === "menu") {
    return (
      <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f] flex flex-col">
        <header className="px-6 sm:px-12 py-6 flex items-center justify-between max-w-7xl w-full mx-auto">
          <button
            onClick={() => setVista("portada")}
            className="text-sm font-medium text-[#6e6e73] hover:text-[#1d1d1f] transition flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            Inicio
          </button>
          <span
            className="text-lg font-semibold tracking-tight"
            style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
          >
            Achica tizque, ¿auh canin?
          </span>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto px-6 sm:px-12 pb-16 pt-4">
          <div className="mb-10">
            <h1
              className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#1d1d1f]"
              style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
            >
              Elige una disciplina.
            </h1>
            <p className="text-[#6e6e73] text-base sm:text-lg mt-2">
              Filosofía Nivel 1 ya está disponible. Las demás áreas abrirán próximamente.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {ASIGNATURAS.map((asig) => (
              <div
                key={asig.id}
                onClick={() => asig.activa && setVista("lobby-filosofia")}
                className={`group relative h-80 rounded-[28px] overflow-hidden p-7 flex flex-col justify-between transition-all duration-500 ease-out bg-gradient-to-br ${asig.gradiente} ${asig.texto} shadow-[0_8px_30px_rgba(0,0,0,0.08)] hover:shadow-[0_24px_48px_rgba(0,0,0,0.18)] hover:scale-[1.035] ${
                  asig.activa ? "cursor-pointer" : "cursor-default opacity-90 hover:opacity-100"
                }`}
              >
                <div
                  className="absolute inset-0 bg-cover bg-center opacity-25 group-hover:opacity-40 group-hover:scale-110 transition-all duration-700"
                  style={{ backgroundImage: `url('${asig.imagen}')` }}
                />

                <div className="relative z-10">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.14em] opacity-80">
                    {asig.subtitulo}
                  </div>
                  <h2
                    className="text-3xl font-bold mt-1.5"
                    style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
                  >
                    {asig.nombre}
                  </h2>
                  <p className="text-sm mt-2 opacity-85 max-w-[85%] leading-relaxed">
                    {asig.detalle}
                  </p>
                </div>

                <div className="relative z-10 flex items-end justify-between">
                  <span
                    className="text-5xl opacity-80 group-hover:scale-110 transition-transform duration-500"
                    style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
                  >
                    {asig.simbolo}
                  </span>

                  <span
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                      asig.activa
                        ? "bg-white/90 text-[#1d1d1f] group-hover:scale-110 group-hover:rotate-90 shadow"
                        : "bg-black/15 text-current opacity-60"
                    }`}
                  >
                    {asig.activa ? <Plus className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    );
  }

  /* ---------------- PANTALLA 2.5: LOBBY DE FILOSOFÍA ---------------- */
  if (vista === "lobby-filosofia") {
    return (
      <LobbyFilosofia
        onSelectN1={() => setVista("filosofia")}
        onVolverAsignaturas={() => setVista("menu")}
      />
    );
  }

  /* ---------------- PANTALLA 3: ÁRBOL MAESTRO DE FILOSOFÍA ---------------- */
  return (
    <div className="min-h-screen flex flex-col mapa-rustico text-[#2c1a0b]">
      <header className="px-6 py-3.5 bg-[#3c2614]/95 text-[#f7ecd6] border-b-2 border-[#8c6438] flex items-center justify-between shadow-lg z-20">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setVista("lobby-filosofia")}
            className="flex items-center gap-1.5 text-sm font-medium text-[#e6c999] hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Claro de Filosofía
          </button>
          <div className="h-5 w-px bg-[#8c6438]/60" />
          <div>
            <h1
              className="text-xl font-bold tracking-wide leading-none"
              style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
            >
              Filosofía · Árbol maestro
            </h1>
            <p className="text-[11px] text-[#d6be96] mt-0.5">
              {nodosConLeccionActiva} / {grafo?.nodos.length || 45} nodos con lección activa · {completados.length} / {totalLeccionesDisponibles} lecciones completadas
            </p>
          </div>
        </div>

        {completados.length > 0 && (
          <button
            onClick={reiniciarProgreso}
            title="Reiniciar progreso"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5c3a1e] hover:bg-[#734a27] text-[#f7ecd6] text-xs font-medium transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar
          </button>
        )}
      </header>

      <main className="w-full relative" style={{ height: "calc(100vh - 64px)" }}>
        {!curso || !cursoTanda1 || !cursoTanda2 || !grafo ? (
          <div className="h-full flex items-center justify-center text-[#3c2614] font-serif text-lg">
            Cargando pergaminos...
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setMostrarPuentes((visible) => !visible)}
              aria-pressed={mostrarPuentes}
              className={`absolute right-4 top-4 z-10 inline-flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium shadow-sm transition ${
                mostrarPuentes
                  ? "border-[#66785e] bg-[#edf0e7] text-[#344231]"
                  : "border-[#9d805c]/70 bg-[#f4e7cb]/90 text-[#5c3d22] hover:bg-[#fff8e9]"
              }`}
            >
              <Link2 className="h-3.5 w-3.5" />
              Mostrar puentes conceptuales
            </button>
            <ReactFlow
              nodes={flowNodes}
              edges={flowEdges}
              nodeTypes={nodeTypes}
              fitView
              fitViewOptions={{ padding: 0.16 }}
            >
              <Controls className="!bg-[#f4e7cb] !border-[#8c6438] !text-[#3c2614]" />
              <MiniMap
                nodeColor={(node) => (node.data as NodoArbolData).colorRama}
                maskColor="rgba(60, 38, 20, 0.35)"
                className="!bg-[#e6d5b8] !border-[#8c6438]"
              />
            </ReactFlow>
          </>
        )}
      </main>

      {nodoActivo && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#1f1308]/60 backdrop-blur-xs">
          <div className="w-full max-w-2xl h-full bg-[#faf3e3] text-[#2b1d10] border-l-4 border-[#8c6438] flex flex-col shadow-2xl">
            <div className="px-7 py-5 border-b border-[#d6c29f] bg-[#f2e5c9] flex items-start justify-between gap-4">
              <div>
                <span
                  className="text-[10px] font-bold uppercase tracking-[0.18em] px-2.5 py-0.5 rounded-full text-white"
                  style={{ backgroundColor: grafo?.ramas.find((rama) => rama.id === nodoActivo.rama)?.color || "#6e4c2a" }}
                >
                  {ramaActiva}
                </span>
                <h2
                  className="mt-2 text-3xl font-bold leading-tight text-[#2c1a0b]"
                  style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
                >
                  {nodoActivo.titulo}
                </h2>
              </div>
              <button
                onClick={() => setNodoActivo(null)}
                aria-label="Cerrar lector"
                className="rounded-full p-2 text-[#5c3d22] transition hover:bg-[#e2d0ad]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-7 py-6">
              {leccionesNodo.length > 1 && (
                <div className="flex flex-wrap gap-2 border-b border-[#d6c29f] pb-3" role="tablist" aria-label="Lecciones del nodo">
                  {leccionesNodo.map((leccion) => (
                    <button
                      key={leccion.id}
                      type="button"
                      role="tab"
                      aria-selected={leccion.id === (leccionActiva?.id || "")}
                      onClick={() => {
                        setLeccionSeleccionadaId(leccion.id);
                        setMostrarAuditoria(false);
                      }}
                      className={`rounded-md border px-3 py-2 text-left text-xs transition ${
                        leccion.id === (leccionActiva?.id || "")
                          ? "border-[#8c6438] bg-[#e8d4ad] font-semibold text-[#3c2614]"
                          : "border-[#d6c29f] bg-[#f8f0df] text-[#604a31] hover:bg-[#efe2c7]"
                      }`}
                    >
                      {leccion.titulo}
                    </button>
                  ))}
                </div>
              )}

              {leccionActiva ? (
                <>
                  <article
                    className="capitular-lector space-y-4 text-[15.5px] leading-relaxed text-[#2f2012] [&_h2]:border-t [&_h2]:border-[#e0cfa9] [&_h2]:pt-5 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-[#5c3a1e] [&_blockquote]:rounded-r-lg [&_blockquote]:border-l-4 [&_blockquote]:border-[#b47a28] [&_blockquote]:bg-[#f2e6cb] [&_blockquote]:px-4 [&_blockquote]:py-2.5 [&_blockquote]:italic [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_strong]:text-[#1f1308]"
                    style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                  >
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {leccionActiva.contenido_markdown}
                    </ReactMarkdown>
                  </article>

                  <div className="overflow-hidden rounded-xl border border-[#d6c29f] bg-[#f4e9d3]">
                    <button
                      onClick={() => setMostrarAuditoria((visible) => !visible)}
                      className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-[#5c3a1e] transition hover:bg-[#ebdcb9]"
                    >
                      <span>Fuentes verificadas y auditoría ({leccionActiva.estado_auditoria})</span>
                      {mostrarAuditoria ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                    {mostrarAuditoria && (
                      <div className="space-y-2.5 border-t border-[#d6c29f] px-4 pb-4 pt-3 text-xs text-[#4a3520]">
                        <div>
                          <strong>Fuente principal: </strong>
                          <a
                            href={leccionActiva.fuente_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 break-all text-[#8c5a2b] hover:underline"
                          >
                            {leccionActiva.fuente_url} <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        </div>
                        <div>
                          <strong>Caracteres analizados: </strong>
                          {leccionActiva.caracteres_fuente.toLocaleString()}
                        </div>
                        <div>
                          <strong>Observaciones del auditor:</strong>
                          <ul className="mt-1 list-disc space-y-1 pl-5">
                            {leccionActiva.observaciones_auditor.map((observacion, indice) => (
                              <li key={indice}>{observacion}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <section className="space-y-6" aria-labelledby="proximamente-titulo">
                  <div className="border-b border-[#dcc9a4] pb-5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8c6438]">
                      Contenido en preparación
                    </p>
                    <h3
                      id="proximamente-titulo"
                      className="mt-2 text-3xl font-bold text-[#3c2614]"
                      style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
                    >
                      Próximamente en N1
                    </h3>
                  </div>
                  <dl className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <dt className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#8c6438]">Rama</dt>
                      <dd className="mt-1 text-sm font-medium text-[#3c2614]">{ramaActiva}</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#8c6438]">Nivel</dt>
                      <dd className="mt-1 text-sm font-medium text-[#3c2614]">
                        {nodoActivo.niveles_disponibles.join(" · ") || `N${nodoActivo.nivel || 1}`}
                      </dd>
                    </div>
                  </dl>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-[#5c3a1e]">
                      Fuentes verificadas
                    </h4>
                    {nodoActivo.fuentes_verificadas?.length ? (
                      <ul className="mt-3 space-y-2 text-sm">
                        {nodoActivo.fuentes_verificadas.map((fuente) => (
                          <li key={fuente}>
                            <a
                              href={fuente}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-start gap-2 break-all text-[#80542d] hover:underline"
                            >
                              <span>{fuente}</span>
                              <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            </a>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-sm text-[#76634b]">Aún no hay fuentes verificadas registradas.</p>
                    )}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-[#5c3a1e]">
                      Fuentes de referencia por verificar
                    </h4>
                    {nodoActivo.fuentes_sugeridas?.length ? (
                      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[#604a31]">
                        {nodoActivo.fuentes_sugeridas.map((fuente) => (
                          <li key={fuente}>{fuente}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-sm text-[#76634b]">Aún no hay referencias sugeridas registradas.</p>
                    )}
                  </div>
                </section>
              )}
            </div>

            <div className="px-7 py-4 border-t border-[#d6c29f] bg-[#f2e5c9] flex items-center justify-between">
              <button
                onClick={() => setNodoActivo(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-[#5c3a1e] hover:bg-[#e2d0ad] transition"
              >
                Cerrar
              </button>
              {leccionActiva && (
                <button
                  onClick={() => alternarCompletado(leccionActiva.id)}
                  className={`flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold shadow transition ${
                    completados.includes(leccionActiva.id)
                      ? "bg-[#2f6f44] text-white hover:bg-[#255936]"
                      : "bg-[#5c3a1e] text-[#faf3e3] hover:bg-[#452b16]"
                  }`}
                >
                  <Check className="h-4 w-4" />
                  {completados.includes(leccionActiva.id)
                    ? "Lección completada"
                    : "Marcar como completada"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}