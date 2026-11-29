"use client";

import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

export default function Paginacion({ total, pagina, porPagina = 10, onChange }) {
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina));
  if (total <= porPagina) return null;

  const actual = Math.min(Math.max(1, pagina), totalPaginas);
  const desde = (actual - 1) * porPagina + 1;
  const hasta = Math.min(actual * porPagina, total);

  const paginas = [];
  for (let i = 1; i <= totalPaginas; i++) {
    if (i === 1 || i === totalPaginas || Math.abs(i - actual) <= 1) {
      paginas.push(i);
    } else if (paginas[paginas.length - 1] !== "...") {
      paginas.push("...");
    }
  }

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-t border-slate-200 bg-white text-xs">
      <p className="text-slate-500 tabular-nums">
        Mostrando <strong className="text-slate-800">{desde}–{hasta}</strong> de{" "}
        <strong className="text-slate-800">{total}</strong>
      </p>

      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={actual <= 1}
          onClick={() => onChange(actual - 1)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          aria-label="Página anterior"
        >
          <FiChevronLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Anterior</span>
        </button>

        {paginas.map((p, idx) =>
          p === "..." ? (
            <span key={`e-${idx}`} className="px-2 text-slate-400">…</span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onChange(p)}
              className={`min-w-8 h-8 px-2 rounded-lg font-semibold tabular-nums transition-colors cursor-pointer ${
                p === actual
                  ? "bg-[#0F2547] text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {p}
            </button>
          )
        )}

        <button
          type="button"
          disabled={actual >= totalPaginas}
          onClick={() => onChange(actual + 1)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          aria-label="Página siguiente"
        >
          <span className="hidden sm:inline">Siguiente</span>
          <FiChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
