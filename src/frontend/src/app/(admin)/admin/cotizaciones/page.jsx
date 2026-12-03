"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cotizacionService } from "@/src/services/api";
import { formatearMoneda } from "@/src/utils/formatters";

const POR_PAGINA = 10;

const EVALUACION = {
  perfiles: 4846,
  casosPrueba: 970,
  aciertos: 881,
  f1Macro: 0.9093407846237014,
};

const ESTADOS = [
  { valor: "pendiente", nombre: "Pendiente" },
  { valor: "contactado", nombre: "Contactado" },
  { valor: "aprobada", nombre: "Aprobada" },
  { valor: "rechazada", nombre: "Rechazada" },
];

const COLOR_ESTADO = {
  pendiente: "border-amber-200 bg-amber-50 text-amber-800",
  contactado: "border-blue-200 bg-blue-50 text-blue-800",
  aprobada: "border-emerald-200 bg-emerald-50 text-emerald-800",
  rechazada: "border-red-200 bg-red-50 text-red-800",
};

const formatoCantidad = new Intl.NumberFormat("es-CL", {
  useGrouping: "always",
});

const formatoPorcentaje = new Intl.NumberFormat("es-CL", {
  style: "percent",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function EvaluacionCotizador() {
  const indicadores = [
    {
      nombre: "Total de perfiles simulados",
      valor: formatoCantidad.format(EVALUACION.perfiles),
      detalle:
        "Cada perfil representa un escenario de consumo eléctrico utilizado para evaluar qué potencia solar recomendar.",
    },
    {
      nombre: "Exactitud",
      valor: formatoPorcentaje.format(
        EVALUACION.aciertos / EVALUACION.casosPrueba
      ),
      detalle:
        "Porcentaje de perfiles de prueba para los que la potencia recomendada coincidió con la potencia esperada.",
    },
    {
      nombre: "F1 macro",
      valor: formatoPorcentaje.format(EVALUACION.f1Macro),
      detalle:
        "Resume la precisión y la sensibilidad del modelo y asigna el mismo peso a cada una de las cinco categorías de potencia.",
    },
  ];

  return (
    <section
      aria-labelledby="titulo-evaluacion"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <h2 id="titulo-evaluacion" className="text-lg font-bold text-[#0F2547]">
        Evaluación del cotizador solar
      </h2>

      <p className="mt-1 text-sm text-slate-600">
        Resultados de la recomendación de potencia solar en perfiles de
        consumo simulados.
      </p>

      <dl className="mt-5 grid gap-3 md:grid-cols-3">
        {indicadores.map((indicador) => (
          <div
            key={indicador.nombre}
            className="rounded-xl border border-slate-200 bg-slate-50 p-4"
          >
            <dt className="text-sm font-semibold text-slate-600">
              {indicador.nombre}
            </dt>

            <dd className="mt-2 text-3xl font-bold tabular-nums text-[#0F2547]">
              {indicador.valor}
            </dd>

            <dd className="mt-2 text-xs leading-5 text-slate-600">
              {indicador.detalle}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function AdminCotizacionesPage() {
  const [cotizaciones, setCotizaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [guardandoId, setGuardandoId] = useState(null);

  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [pagina, setPagina] = useState(1);

  const [errorCarga, setErrorCarga] = useState("");
  const [errorEstado, setErrorEstado] = useState("");
  const [aviso, setAviso] = useState("");

  const versionCarga = useRef(0);
  const cambioEnCurso = useRef(false);

  const cargarCotizaciones = useCallback(async () => {
    if (cambioEnCurso.current) return;

    const version = ++versionCarga.current;
    setActualizando(true);

    try {
      const datos = await cotizacionService.getAll();

      if (version !== versionCarga.current) return;

      if (!Array.isArray(datos)) {
        throw new Error("Respuesta de cotizaciones inválida");
      }

      setCotizaciones(datos);
      setErrorCarga("");
    } catch {
      if (version === versionCarga.current) {
        setErrorCarga(
          "No se pudieron cargar las cotizaciones. Comprueba tu conexión y pulsa Actualizar."
        );
      }
    } finally {
      if (version === versionCarga.current) {
        setCargando(false);
        setActualizando(false);
      }
    }
  }, []);

  useEffect(() => {
    cargarCotizaciones();

    function actualizarSiVisible() {
      if (document.visibilityState === "visible") {
        cargarCotizaciones();
      }
    }

    const intervalo = window.setInterval(actualizarSiVisible, 30000);

    document.addEventListener("visibilitychange", actualizarSiVisible);
    window.addEventListener("focus", actualizarSiVisible);

    return () => {
      versionCarga.current += 1;
      window.clearInterval(intervalo);
      document.removeEventListener("visibilitychange", actualizarSiVisible);
      window.removeEventListener("focus", actualizarSiVisible);
    };
  }, [cargarCotizaciones]);

  async function cambiarEstado(id, nuevoEstado) {
    if (cambioEnCurso.current) return;

    cambioEnCurso.current = true;
    versionCarga.current += 1;

    setActualizando(false);
    setGuardandoId(id);
    setErrorEstado("");
    setAviso("");

    try {
      await cotizacionService.updateEstado(id, nuevoEstado);

      setCotizaciones((actuales) =>
        actuales.map((cotizacion) =>
          cotizacion.id === id
            ? { ...cotizacion, estado: nuevoEstado }
            : cotizacion
        )
      );

      setAviso(`Se actualizó el estado de la cotización COT-${id}.`);
    } catch {
      setErrorEstado(
        `No se pudo guardar el estado de COT-${id}. Actualiza la lista para comprobarlo.`
      );
    } finally {
      cambioEnCurso.current = false;
      setGuardandoId(null);
    }
  }

  const filtradas = useMemo(() => {
    const texto = busqueda.trim().toLocaleLowerCase("es-CL");

    return cotizaciones.filter((cotizacion) => {
      const estado = cotizacion.estado || "pendiente";
      const comuna = (cotizacion.comuna || "").toLocaleLowerCase("es-CL");
      const identificador = `cot-${cotizacion.id}`.toLowerCase();

      const coincideEstado =
        filtroEstado === "todos" || estado === filtroEstado;

      const coincideTexto =
        !texto || comuna.includes(texto) || identificador.includes(texto);

      return coincideEstado && coincideTexto;
    });
  }, [cotizaciones, busqueda, filtroEstado]);

  const totalPaginas = Math.max(1, Math.ceil(filtradas.length / POR_PAGINA));
  const paginaActual = Math.min(pagina, totalPaginas);
  const inicio = (paginaActual - 1) * POR_PAGINA;
  const visibles = filtradas.slice(inicio, inicio + POR_PAGINA);

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 pb-12">
      <header className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-[#0F2547]">
          Solicitudes y cotizaciones
        </h1>
      </header>

      <EvaluacionCotizador />

      <section
        aria-labelledby="titulo-cotizaciones"
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2
              id="titulo-cotizaciones"
              className="text-lg font-bold text-[#0F2547]"
            >
              Cotizaciones registradas
              {!cargando && !errorCarga && ` (${cotizaciones.length})`}
            </h2>

            <p className="mt-1 text-sm text-slate-600">
              Revisa las solicitudes de los clientes y actualiza su estado comercial.
            </p>
          </div>

          <button
            type="button"
            onClick={cargarCotizaciones}
            disabled={actualizando || guardandoId !== null}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-[#0F2547] hover:bg-slate-50 disabled:opacity-50"
          >
            {actualizando ? "Actualizando…" : "Actualizar"}
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-semibold text-slate-700">
            Buscar por comuna o ID
            <input
              type="search"
              value={busqueda}
              onChange={(evento) => {
                setBusqueda(evento.target.value);
                setPagina(1);
              }}
              placeholder="Ejemplo: Concón o COT-12"
              className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
            />
          </label>

          <label className="text-sm font-semibold text-slate-700">
            Estado comercial
            <select
              value={filtroEstado}
              onChange={(evento) => {
                setFiltroEstado(evento.target.value);
                setPagina(1);
              }}
              className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
            >
              <option value="todos">Todos los estados</option>
              {ESTADOS.map((estado) => (
                <option key={estado.valor} value={estado.valor}>
                  {estado.nombre}
                </option>
              ))}
            </select>
          </label>
        </div>

        {errorCarga && (
          <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">
            {errorCarga}
          </p>
        )}

        {errorEstado && (
          <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">
            {errorEstado}
          </p>
        )}

        {aviso && (
          <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
            {aviso}
          </p>
        )}

        <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[700px] text-left text-sm">
            <caption className="sr-only">
              Solicitudes de cotización de los clientes
            </caption>

            <thead className="bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                <th scope="col" className="px-4 py-3">ID</th>
                <th scope="col" className="px-4 py-3">Comuna</th>
                <th scope="col" className="px-4 py-3">Consumo mensual</th>
                <th scope="col" className="px-4 py-3">Presupuesto</th>
                <th scope="col" className="px-4 py-3">Fecha</th>
                <th scope="col" className="px-4 py-3">Estado comercial</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {cargando ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-600">
                    Cargando cotizaciones…
                  </td>
                </tr>
              ) : visibles.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-600">
                    {errorCarga
                      ? "No se pudo obtener la lista."
                      : cotizaciones.length === 0
                        ? "Aún no hay cotizaciones registradas."
                        : "No hay cotizaciones que coincidan con los filtros."}
                  </td>
                </tr>
              ) : (
                visibles.map((cotizacion) => {
                  const estadoActual = cotizacion.estado || "pendiente";
                  const estadoConocido = ESTADOS.some(
                    (estado) => estado.valor === estadoActual
                  );

                  return (
                    <tr key={cotizacion.id} className="hover:bg-slate-50">
                      <th
                        scope="row"
                        className="whitespace-nowrap px-4 py-3 font-semibold text-[#0F2547]"
                      >
                        COT-{cotizacion.id}
                      </th>

                      <td className="px-4 py-3">
                        {cotizacion.comuna || "No especificada"}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3">
                        {cotizacion.consumo_kwh_mensual != null
                          ? `${cotizacion.consumo_kwh_mensual} kWh/mes`
                          : "No indicado"}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3">
                        {cotizacion.presupuesto_estimado != null
                          ? formatearMoneda(cotizacion.presupuesto_estimado)
                          : "A convenir"}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3">
                        {cotizacion.fecha_solicitud
                          ? new Date(cotizacion.fecha_solicitud).toLocaleDateString("es-CL")
                          : "Sin fecha"}
                      </td>

                      <td className="px-4 py-3">
                        <select
                          aria-label={`Estado de la cotización COT-${cotizacion.id}`}
                          value={estadoActual}
                          disabled={guardandoId !== null}
                          onChange={(evento) =>
                            cambiarEstado(cotizacion.id, evento.target.value)
                          }
                          className={`rounded-lg border px-2 py-1 text-xs font-semibold disabled:opacity-60 ${
                            COLOR_ESTADO[estadoActual] || "border-slate-200 bg-slate-50"
                          }`}
                        >
                          {!estadoConocido && (
                            <option value={estadoActual}>{estadoActual}</option>
                          )}

                          {ESTADOS.map((estado) => (
                            <option key={estado.valor} value={estado.valor}>
                              {estado.nombre}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {totalPaginas > 1 && (
          <nav
            aria-label="Páginas de cotizaciones"
            className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm"
          >
            <button
              type="button"
              disabled={paginaActual === 1}
              onClick={() => setPagina(paginaActual - 1)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-40"
            >
              Anterior
            </button>

            <span className="text-slate-600">
              Página {paginaActual} de {totalPaginas}
            </span>

            <button
              type="button"
              disabled={paginaActual === totalPaginas}
              onClick={() => setPagina(paginaActual + 1)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-40"
            >
              Siguiente
            </button>
          </nav>
        )}
      </section>
    </main>
  );
}