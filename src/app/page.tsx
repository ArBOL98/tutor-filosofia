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
  BookOpen,
  X,
  ArrowLeft,
  ExternalLink,
  RotateCcw,
  Plus,
} from "lucide-react";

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

const COLORES_RAMA: Record<string, string> = {
  logica: "#8c5a2b",
  epistemologia: "#4a6b48",
  metafisica: "#7d4b63",
  etica: "#5c4a72",
  politica: "#8f3c33",
  estetica: "#a8762c",
};

const NOMBRES_RAMA: Record<string, string> = {
  logica: "Lógica",
  epistemologia: "Epistemología",
  metafisica: "Metafísica",
  etica: "Ética",
  politica: "Política",
  estetica: "Estética",
};

const SIMBOLOS_NODO: Record<string, string> = {
  log_01: "Α",
  log_02: "Λ",
  log_03: "Σ",
  epi_01: "Ε",
  epi_02: "Ν",
  epi_03: "Φ",
  met_01: "Ω",
  met_02: "Δ",
  met_03: "Ψ",
  eti_01: "Θ",
  eti_02: "Η",
  eti_03: "Κ",
  pol_01: "Π",
  pol_02: "Ρ",
  est_01: "Χ",
};

const ASIGNATURAS = [
  {
    id: "filosofia",
    nombre: "Filosofía",
    subtitulo: "15 lecciones · Nivel 1",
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

function MedallonNodo({
  data,
}: {
  data: {
    nodo: NodoCurso;
    estado: "bloqueado" | "disponible" | "completado";
    alAbrir: () => void;
  };
}) {
  const { nodo, estado, alAbrir } = data;
  const colorRama = COLORES_RAMA[nodo.rama.toLowerCase()] || "#6e4c2a";
  const simbolo = SIMBOLOS_NODO[nodo.id] || nodo.titulo.charAt(0).toUpperCase();

  const anilloClase =
    estado === "completado"
      ? "border-emerald-700 bg-[#e6edd9] text-emerald-900 shadow-lg"
      : estado === "disponible"
      ? "border-[#b47a28] bg-[#f4e7cb] text-[#3d2511] nodo-pulso hover:scale-110"
      : "border-[#7a6b58] bg-[#bfb39d] text-[#5c5143] opacity-80";

  return (
    <div
      onClick={alAbrir}
      className="flex flex-col items-center cursor-pointer group select-none w-44"
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-[#5c3d22] !border-[#e6d5b8] !w-2.5 !h-2.5"
      />
      <div
        className={`relative w-20 h-20 rounded-full border-4 flex items-center justify-center transition-transform duration-300 ${anilloClase}`}
      >
        <span
          className="text-3xl font-bold"
          style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
        >
          {simbolo}
        </span>

        <span
          className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full border-2 border-[#f4e7cb] flex items-center justify-center shadow"
          style={{
            backgroundColor:
              estado === "completado"
                ? "#2f6f44"
                : estado === "disponible"
                ? colorRama
                : "#6b5f50",
          }}
        >
          {estado === "completado" && <Check className="w-3.5 h-3.5 text-white" />}
          {estado === "disponible" && <BookOpen className="w-3.5 h-3.5 text-white" />}
          {estado === "bloqueado" && <Lock className="w-3.5 h-3.5 text-stone-200" />}
        </span>
      </div>

      <div className="mt-2.5 px-3 py-1 rounded-md bg-[#3c2614]/90 border border-[#b49060]/60 shadow-md text-center transition-transform duration-200 group-hover:scale-105">
        <div className="text-[9px] uppercase tracking-[0.16em] text-[#e6c999] font-semibold">
          {NOMBRES_RAMA[nodo.rama.toLowerCase()] || nodo.rama}
        </div>
        <div
          className="text-xs font-semibold text-[#fbf3e4] leading-tight mt-0.5"
          style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
        >
          {nodo.titulo}
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-[#5c3d22] !border-[#e6d5b8] !w-2.5 !h-2.5"
      />
    </div>
  );
}

const nodeTypes = { medallon: MedallonNodo };

export default function Home() {
  const [curso, setCurso] = useState<CursoData | null>(null);
  const [vista, setVista] = useState<"portada" | "menu" | "filosofia">("portada");
  const [completados, setCompletados] = useState<string[]>([]);
  const [nodoActivo, setNodoActivo] = useState<NodoCurso | null>(null);
  const [mostrarAuditoria, setMostrarAuditoria] = useState(false);

  useEffect(() => {
    fetch("/datos/curso_filosofia_n1.json")
      .then((r) => r.json())
      .then((d: CursoData) => setCurso(d))
      .catch((err) => console.error("Error cargando curso_filosofia_n1.json:", err));

    const guardado = localStorage.getItem("tutor_filosofia_completados");
    if (guardado) {
      try {
        setCompletados(JSON.parse(guardado));
      } catch {}
    }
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

  const getEstadoNodo = (n: NodoCurso): "bloqueado" | "disponible" | "completado" => {
    if (completados.includes(n.id)) return "completado";
    const ok = (n.prerequisitos || []).every((p) => completados.includes(p));
    return ok ? "disponible" : "bloqueado";
  };

  const { flowNodes, flowEdges } = useMemo(() => {
    if (!curso) return { flowNodes: [] as Node[], flowEdges: [] as Edge[] };

    const porRama: Record<string, NodoCurso[]> = {};
    curso.nodos.forEach((n) => {
      const r = n.rama.toLowerCase();
      if (!porRama[r]) porRama[r] = [];
      porRama[r].push(n);
    });

    const ramas = Object.keys(porRama);
    const nodes: Node[] = [];
    const edges: Edge[] = [];

    ramas.forEach((rama, colIdx) => {
      porRama[rama].forEach((n, rowIdx) => {
        const estado = getEstadoNodo(n);
        nodes.push({
          id: n.id,
          type: "medallon",
          position: { x: colIdx * 230, y: rowIdx * 200 },
          data: {
            nodo: n,
            estado,
            alAbrir: () => {
              setNodoActivo(n);
              setMostrarAuditoria(false);
            },
          },
        });

        (n.prerequisitos || []).forEach((pre) => {
          const desbloqueado = completados.includes(pre);
          edges.push({
            id: `${pre}->${n.id}`,
            source: pre,
            target: n.id,
            animated: desbloqueado && estado !== "completado",
            style: {
              stroke: desbloqueado ? "#2f6f44" : "#6b5035",
              strokeWidth: desbloqueado ? 3 : 2,
              strokeDasharray: desbloqueado ? undefined : "6 5",
            },
          });
        });
      });
    });

    return { flowNodes: nodes, flowEdges: edges };
  }, [curso, completados]);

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
                onClick={() => asig.activa && setVista("filosofia")}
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

  /* ---------------- PANTALLA 3: ÁRBOL RÚSTICO DE FILOSOFÍA ---------------- */
  return (
    <div className="min-h-screen flex flex-col mapa-rustico text-[#2c1a0b]">
      <header className="px-6 py-3.5 bg-[#3c2614]/95 text-[#f7ecd6] border-b-2 border-[#8c6438] flex items-center justify-between shadow-lg z-20">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setVista("menu")}
            className="flex items-center gap-1.5 text-sm font-medium text-[#e6c999] hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Asignaturas
          </button>
          <div className="h-5 w-px bg-[#8c6438]/60" />
          <div>
            <h1
              className="text-xl font-bold tracking-wide leading-none"
              style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
            >
              Filosofía · Nivel 1
            </h1>
            <p className="text-[11px] text-[#d6be96] mt-0.5">
              {completados.length} / {curso?.nodos.length || 15} nodos conquistados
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
        {!curso ? (
          <div className="h-full flex items-center justify-center text-[#3c2614] font-serif text-lg">
            Cargando pergaminos...
          </div>
        ) : (
          <ReactFlow
            nodes={flowNodes}
            edges={flowEdges}
            nodeTypes={nodeTypes}
            fitView
          >
            <Controls className="!bg-[#f4e7cb] !border-[#8c6438] !text-[#3c2614]" />
            <MiniMap
              nodeColor={(n) => {
                const d = n.data as { estado: string };
                if (d.estado === "completado") return "#2f6f44";
                if (d.estado === "disponible") return "#b47a28";
                return "#7a6b58";
              }}
              maskColor="rgba(60, 38, 20, 0.35)"
              className="!bg-[#e6d5b8] !border-[#8c6438]"
            />
          </ReactFlow>
        )}
      </main>

      {nodoActivo && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#1f1308]/60 backdrop-blur-xs">
          <div className="w-full max-w-2xl h-full bg-[#faf3e3] text-[#2b1d10] border-l-4 border-[#8c6438] flex flex-col shadow-2xl">
            <div className="px-7 py-5 border-b border-[#d6c29f] bg-[#f2e5c9] flex items-start justify-between gap-4">
              <div>
                <span
                  className="text-[10px] font-bold uppercase tracking-[0.18em] px-2.5 py-0.5 rounded-full text-white"
                  style={{
                    backgroundColor:
                      COLORES_RAMA[nodoActivo.rama.toLowerCase()] || "#6e4c2a",
                  }}
                >
                  {NOMBRES_RAMA[nodoActivo.rama.toLowerCase()] || nodoActivo.rama}
                </span>
                <h2
                  className="text-3xl font-bold text-[#2c1a0b] mt-2 leading-tight"
                  style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
                >
                  {nodoActivo.titulo}
                </h2>
              </div>
              <button
                onClick={() => setNodoActivo(null)}
                className="p-2 rounded-full text-[#5c3d22] hover:bg-[#e2d0ad] transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-7 py-6 space-y-6">
              <article
                className="capitular-lector space-y-4 text-[15.5px] leading-relaxed text-[#2f2012] [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-[#5c3a1e] [&_h2]:pt-5 [&_h2]:border-t [&_h2]:border-[#e0cfa9] [&_blockquote]:border-l-4 [&_blockquote]:border-[#b47a28] [&_blockquote]:bg-[#f2e6cb] [&_blockquote]:px-4 [&_blockquote]:py-2.5 [&_blockquote]:rounded-r-lg [&_blockquote]:italic [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_strong]:text-[#1f1308]"
                style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
              >
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {nodoActivo.contenido_markdown}
                </ReactMarkdown>
              </article>

              <div className="border border-[#d6c29f] rounded-xl bg-[#f4e9d3] overflow-hidden">
                <button
                  onClick={() => setMostrarAuditoria((v) => !v)}
                  className="w-full px-4 py-3 flex items-center justify-between text-left text-xs font-bold uppercase tracking-wider text-[#5c3a1e] hover:bg-[#ebdcb9] transition"
                >
                  <span>
                    Fuentes verificadas y auditoría ({nodoActivo.estado_auditoria})
                  </span>
                  {mostrarAuditoria ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
                {mostrarAuditoria && (
                  <div className="px-4 pb-4 pt-3 border-t border-[#d6c29f] text-xs space-y-2.5 text-[#4a3520]">
                    <div>
                      <strong>Fuente principal: </strong>
                      <a
                        href={nodoActivo.fuente_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#8c5a2b] hover:underline inline-flex items-center gap-1"
                      >
                        {nodoActivo.fuente_url} <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <div>
                      <strong>Caracteres analizados: </strong>
                      {nodoActivo.caracteres_fuente.toLocaleString()}
                    </div>
                    <div>
                      <strong>Observaciones del auditor:</strong>
                      <ul className="list-disc pl-5 mt-1 space-y-1">
                        {nodoActivo.observaciones_auditor.map((obs, idx) => (
                          <li key={idx}>{obs}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="px-7 py-4 border-t border-[#d6c29f] bg-[#f2e5c9] flex items-center justify-between">
              <button
                onClick={() => setNodoActivo(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-[#5c3a1e] hover:bg-[#e2d0ad] transition"
              >
                Cerrar
              </button>
              <button
                onClick={() => alternarCompletado(nodoActivo.id)}
                className={`px-5 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 transition shadow ${
                  completados.includes(nodoActivo.id)
                    ? "bg-[#2f6f44] text-white hover:bg-[#255936]"
                    : "bg-[#5c3a1e] text-[#faf3e3] hover:bg-[#452b16]"
                }`}
              >
                <Check className="w-4 h-4" />
                {completados.includes(nodoActivo.id)
                  ? "Lección completada"
                  : "Marcar como completada"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}