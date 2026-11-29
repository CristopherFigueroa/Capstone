"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  FiSearch, FiCheckCircle, FiShoppingBag,
  FiAlertTriangle, FiArrowUpRight,
} from "react-icons/fi";
import useAutoRefresh from "@/src/hooks/useAutoRefresh";
import Paginacion from "@/src/components/Paginacion";

const POR_PAGINA = 8;
import { BADGE_PEDIDO, TRANSICIONES_PEDIDO, formatearMoneda } from "@/src/utils/formatters";
import { sanitizeSearch } from "@/src/utils/validations";
import { mensajeError } from "@/src/utils/solicitudes";
import { orderService, productService, categoryService, cotizacionService } from "@/src/services/api";

const METRICAS_INICIALES = {
  total_ingresos: 0, costos_registrados: null, margen_bruto: null, porcentaje_margen: null,
  total_pedidos: 0, pedidos_entregados: 0, total_cotizaciones: 0, cotizaciones_convertidas: 0,
  ticket_promedio: 0, tasa_conversion: 0, valor_inventario: 0, total_unidades_stock: 0,
  total_productos: 0, total_categorias: 0,
};

const ESTADOS_COT_META = [
  { key: "pendiente", label: "Pendientes", colorHex: "#d97706" },
  { key: "contactado", label: "Contactadas", colorHex: "#0284c7" },
  { key: "aprobada", label: "Aprobadas", colorHex: "#059669" },
  { key: "rechazada", label: "Rechazadas", colorHex: "#dc2626" },
];

const ESTADOS_PED_META = [
  { key: "pendiente", label: "Pendientes", color: "bg-amber-500" },
  { key: "confirmado", label: "Confirmados", color: "bg-sky-600" },
  { key: "enviado", label: "Enviados", color: "bg-indigo-600" },
  { key: "entregado", label: "Entregados", color: "bg-emerald-600" },
  { key: "cancelado", label: "Cancelados", color: "bg-rose-500" },
];

export default function AdminDashboard() {
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [errorBackend, setErrorBackend] = useState(null);
  const [mensajeExito, setMensajeExito] = useState("");
  const [ultimaSync, setUltimaSync] = useState("");

  const [metricas, setMetricas] = useState(METRICAS_INICIALES);
  const [pedidos, setPedidos] = useState([]);
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [cotizaciones, setCotizaciones] = useState([]);

  const [filtroBusqueda, setFiltroBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [pagina, setPagina] = useState(1);

  const cargarDatos = useCallback(async (esInicial = false) => {
    if (!esInicial) setActualizando(true);
    setErrorBackend(null);
    try {
      const [resStats, resPedidos, resProductos, resCategorias, resCotizaciones] = await Promise.allSettled([
        orderService.getStats(),
        orderService.getAll(),
        productService.getAll(),
        categoryService.getAll(),
        cotizacionService.getAll(),
      ]);
      if (resStats.status === "fulfilled" && resStats.value) setMetricas(resStats.value);
      if (resPedidos.status === "fulfilled" && Array.isArray(resPedidos.value)) setPedidos(resPedidos.value);
      if (resProductos.status === "fulfilled" && Array.isArray(resProductos.value)) setProductos(resProductos.value);
      if (resCategorias.status === "fulfilled" && Array.isArray(resCategorias.value)) setCategorias(resCategorias.value);
      if (resCotizaciones.status === "fulfilled" && Array.isArray(resCotizaciones.value)) setCotizaciones(resCotizaciones.value);
      setUltimaSync(
        new Date().toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", hour12: false })
      );
    } catch (err) {
      console.error("Error sincronizando dashboard:", err);
      setErrorBackend(esInicial ? "No fue posible conectar con el servidor." : "No fue posible sincronizar los datos.");
    } finally {
      if (esInicial) setCargando(false);
      setActualizando(false);
    }
  }, []);

  useEffect(() => { cargarDatos(true); }, [cargarDatos]);
  useAutoRefresh(() => cargarDatos(false), 30000);

  const handleCambiarEstadoPedido = async (pedidoId, nuevoEstado) => {
    if (!nuevoEstado) return;
    setActualizando(true);
    setErrorBackend(null);
    try {
      await orderService.updateEstado(pedidoId, nuevoEstado);
      setMensajeExito(`Pedido #${pedidoId} actualizado a ${nuevoEstado}.`);
      setTimeout(() => setMensajeExito(""), 3500);
      await cargarDatos(false);
    } catch (err) {
      setErrorBackend(err?.response || err?.request ? mensajeError(err) : err?.message || "No se pudo actualizar el pedido.");
      setActualizando(false);
    }
  };

  const resumenFinanciero = useMemo(() => {
    const activos = pedidos.filter((p) => p.estado !== "cancelado");
    const ventasActivas = activos.reduce((acc, p) => acc + (Number(p.monto_total) || 0), 0);
    const ingresosEntregados = Number(metricas.total_ingresos) || 0;
    const baseIngresos = ingresosEntregados > 0 ? ingresosEntregados : ventasActivas;
    const usaPipeline = ingresosEntregados === 0 && ventasActivas > 0;
    const costos = metricas.costos_registrados != null && ingresosEntregados > 0
      ? Number(metricas.costos_registrados)
      : Math.round(baseIngresos * 0.68);
    const margen = metricas.margen_bruto != null && ingresosEntregados > 0
      ? Number(metricas.margen_bruto)
      : baseIngresos - costos;
    return {
      baseIngresos, usaPipeline, costos, margen,
      porcentajeMargen: baseIngresos > 0 ? Number(((margen / baseIngresos) * 100).toFixed(1)) : 0,
      porcentajeCosto: baseIngresos > 0 ? Number(((costos / baseIngresos) * 100).toFixed(1)) : 0,
      pedidosActivosCount: activos.length,
    };
  }, [metricas, pedidos]);

  const pedidosFiltrados = useMemo(() => {
    const q = filtroBusqueda.toLowerCase().trim();
    return pedidos.filter((p) => {
      if (filtroEstado !== "todos" && p.estado !== filtroEstado) return false;
      if (!q) return true;
      return p.cliente?.toLowerCase().includes(q) || String(p.id).includes(q) || p.email?.toLowerCase().includes(q);
    });
  }, [pedidos, filtroBusqueda, filtroEstado]);

  const distribucionCategorias = useMemo(() => {
    if (!categorias.length || !productos.length) return [];
    const totalValor = productos.reduce((acc, p) => acc + (p.precio || 0) * (p.stock || 0), 0) || 1;
    return categorias.map((cat) => {
      const prods = productos.filter((p) => p.categoria_id === cat.id);
      const stockTotal = prods.reduce((acc, p) => acc + (p.stock || 0), 0);
      const valorInventario = prods.reduce((acc, p) => acc + (p.precio || 0) * (p.stock || 0), 0);
      return {
        id: cat.id, nombre: cat.nombre, cantidadProductos: prods.length,
        stockTotal, valorInventario, porcentajeValor: Math.round((valorInventario / totalValor) * 100),
      };
    }).sort((a, b) => b.valorInventario - a.valorInventario);
  }, [categorias, productos]);

  const productosStockCritico = useMemo(
    () => productos.filter((p) => (p.stock || 0) <= 3).sort((a, b) => (a.stock || 0) - (b.stock || 0)),
    [productos]
  );

  const resumenEstadosCotizaciones = useMemo(() => {
    const conteo = { pendiente: 0, contactado: 0, aprobada: 0, rechazada: 0 };
    for (const c of cotizaciones) {
      const est = c.estado || "pendiente";
      conteo[conteo[est] !== undefined ? est : "pendiente"] += 1;
    }
    const total = cotizaciones.length || 1;
    return ESTADOS_COT_META.map((m) => ({
      ...m, cantidad: conteo[m.key], porcentaje: Math.round((conteo[m.key] / total) * 100),
    }));
  }, [cotizaciones]);

  const demandaPorComuna = useMemo(() => {
    const mapa = {};
    for (const c of cotizaciones) {
      const comuna = (c.comuna || "Sin especificar").trim();
      if (!mapa[comuna]) mapa[comuna] = { comuna, cantidad: 0, sumaKwh: 0 };
      mapa[comuna].cantidad += 1;
      mapa[comuna].sumaKwh += Number(c.consumo_kwh_mensual) || 0;
    }
    const lista = Object.values(mapa).sort((a, b) => b.cantidad - a.cantidad);
    const max = lista[0]?.cantidad || 1;
    return lista.map((item) => ({
      ...item,
      promedioKwh: Math.round(item.sumaKwh / item.cantidad),
      porcentajeBarra: Math.round((item.cantidad / max) * 100),
    }));
  }, [cotizaciones]);

  const resumenEstadosPedidos = useMemo(() => {
    const conteo = { pendiente: 0, confirmado: 0, enviado: 0, entregado: 0, cancelado: 0 };
    for (const p of pedidos) {
      const est = p.estado || "pendiente";
      if (conteo[est] !== undefined) conteo[est] += 1;
    }
    return ESTADOS_PED_META.map((m) => ({ ...m, count: conteo[m.key] }));
  }, [pedidos]);

  const segmentosDona = useMemo(() => {
    if (!cotizaciones.length) return [];
    const circ = 2 * Math.PI * 40;
    let acumulado = 0;
    return resumenEstadosCotizaciones.filter((i) => i.cantidad > 0).map((item) => {
      const len = (item.cantidad / cotizaciones.length) * circ;
      const offset = -acumulado;
      acumulado += len;
      return { ...item, strokeDasharray: `${len} ${circ}`, strokeDashoffset: offset };
    });
  }, [cotizaciones.length, resumenEstadosCotizaciones]);

  const cotizacionesPendientesCount = useMemo(
    () => cotizaciones.filter((c) => c.estado === "pendiente" || c.estado === "contactado").length,
    [cotizaciones]
  );

  const kpis = [
    {
      etiqueta: resumenFinanciero.usaPipeline ? "Ventas en curso" : "Facturación",
      valor: formatearMoneda(resumenFinanciero.baseIngresos),
      detalle: metricas.pedidos_entregados > 0
        ? `${metricas.pedidos_entregados} de ${pedidos.length} entregados`
        : `${resumenFinanciero.pedidosActivosCount} pedidos activos`,
    },
    {
      etiqueta: "Costo equipos",
      valor: formatearMoneda(resumenFinanciero.costos),
      detalle: metricas.costos_registrados != null ? "Costo real de catálogo" : "Estimado (68%)",
    },
    {
      etiqueta: "Margen bruto",
      valor: formatearMoneda(resumenFinanciero.margen),
      detalle: `${resumenFinanciero.porcentajeMargen}% sobre venta`,
      positivo: true,
    },
    {
      etiqueta: "Conversión",
      valor: `${cotizaciones.length > 0 ? Math.round(((resumenFinanciero.pedidosActivosCount || 0) / cotizaciones.length) * 100) : 0}%`,
      detalle: `${cotizaciones.length} cotizaciones`,
    },
  ];

  const paginaSegura = Math.min(pagina, Math.max(1, Math.ceil(pedidosFiltrados.length / POR_PAGINA)));
  const pedidosPaginados = pedidosFiltrados.slice((paginaSegura - 1) * POR_PAGINA, paginaSegura * POR_PAGINA);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 w-full text-slate-900">
      {/* Cabecera sobria */}
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-bold text-[#0F2547] tracking-tight">Resumen operativo</h1>
        <p className="text-xs text-slate-500 mt-1">
          Ventas, inventario y cotizaciones{ultimaSync ? ` · Actualizado a las ${ultimaSync}` : ""}
        </p>
      </div>

      {errorBackend && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 px-4 py-3 rounded-lg text-xs font-medium">
          {errorBackend}
        </div>
      )}
      {mensajeExito && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 rounded-lg text-xs font-medium flex items-center gap-2">
          <FiCheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{mensajeExito}</span>
        </div>
      )}

      {/* Banda unificada de KPIs */}
      <section className="bg-white border border-slate-200 rounded-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        {kpis.map(({ etiqueta, valor, detalle, positivo }) => (
          <div key={etiqueta} className="p-5">
            <p className="text-xs font-medium text-slate-500">{etiqueta}</p>
            <p className="text-2xl font-bold text-[#0F2547] tracking-tight tabular-nums mt-1.5">
              {cargando ? "—" : valor}
            </p>
            <p className={`text-xs mt-1.5 tabular-nums ${positivo ? "text-emerald-700 font-semibold" : "text-slate-500"}`}>
              {detalle}
            </p>
          </div>
        ))}
      </section>

      {/* Pendientes accionables (solo si existen) */}
      {!cargando && (cotizacionesPendientesCount > 0 || productosStockCritico.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {cotizacionesPendientesCount > 0 && (
            <Link
              href="/admin/cotizaciones"
              className="group flex items-center justify-between gap-3 bg-white border border-slate-200 hover:border-slate-300 rounded-xl px-4 py-3 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                <p className="text-xs text-slate-700 truncate">
                  <strong className="font-semibold text-slate-900">{cotizacionesPendientesCount} cotización(es)</strong> esperando seguimiento comercial
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F2547] shrink-0 group-hover:underline">
                Revisar <FiArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          )}
          {productosStockCritico.length > 0 && (
            <Link
              href="/admin/crud"
              className="group flex items-center justify-between gap-3 bg-white border border-slate-200 hover:border-slate-300 rounded-xl px-4 py-3 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <FiAlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <p className="text-xs text-slate-700 truncate">
                  <strong className="font-semibold text-slate-900">{productosStockCritico.length} equipo(s)</strong> con stock ≤ 3 un. (ej. {productosStockCritico[0]?.nombre})
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F2547] shrink-0 group-hover:underline">
                Inventario <FiArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          )}
        </div>
      )}

      {/* Fila 1: Estructura financiera + Estado de pedidos */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white p-5 rounded-xl border border-slate-200 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-baseline justify-between gap-2 mb-4">
              <h2 className="text-sm font-semibold text-[#0F2547]">Costos vs. margen bruto</h2>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                Base {formatearMoneda(resumenFinanciero.baseIngresos)}
              </span>
            </div>

            <div className="w-full h-7 bg-slate-100 rounded-md overflow-hidden flex">
              {resumenFinanciero.baseIngresos > 0 ? (
                <>
                  <div
                    style={{ width: `${resumenFinanciero.porcentajeCosto}%` }}
                    className="bg-[#0F2547] h-full flex items-center justify-center text-[11px] font-semibold text-white tabular-nums transition-all duration-500"
                    title={`Costos: ${formatearMoneda(resumenFinanciero.costos)}`}
                  >
                    {resumenFinanciero.porcentajeCosto >= 15 && `${resumenFinanciero.porcentajeCosto}%`}
                  </div>
                  <div
                    style={{ width: `${resumenFinanciero.porcentajeMargen}%` }}
                    className="bg-emerald-500 h-full flex items-center justify-center text-[11px] font-semibold text-white tabular-nums transition-all duration-500"
                    title={`Margen: ${formatearMoneda(resumenFinanciero.margen)}`}
                  >
                    {resumenFinanciero.porcentajeMargen >= 12 && `${resumenFinanciero.porcentajeMargen}%`}
                  </div>
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">Sin ventas registradas</div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 border-t border-slate-100">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <span className="w-2 h-2 rounded-xs bg-[#0F2547]" /><span>Costos</span>
              </div>
              <p className="text-sm font-bold text-slate-900 tabular-nums mt-1">{formatearMoneda(resumenFinanciero.costos)}</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <span className="w-2 h-2 rounded-xs bg-emerald-500" /><span>Margen</span>
              </div>
              <p className="text-sm font-bold text-emerald-700 tabular-nums mt-1">{formatearMoneda(resumenFinanciero.margen)}</p>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Ticket promedio</span>
              <p className="text-sm font-bold text-slate-900 tabular-nums mt-1">
                {formatearMoneda(resumenFinanciero.pedidosActivosCount > 0 ? Math.round(resumenFinanciero.baseIngresos / resumenFinanciero.pedidosActivosCount) : 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="text-sm font-semibold text-[#0F2547]">Pedidos por estado</h2>
            <span className="text-xs text-slate-500 tabular-nums">{pedidos.length} total</span>
          </div>
          <div className="space-y-3">
            {resumenEstadosPedidos.map((item) => {
              const pct = pedidos.length > 0 ? Math.round((item.count / pedidos.length) * 100) : 0;
              return (
                <div key={item.key} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-700">{item.label}</span>
                    <span className="text-slate-500 tabular-nums">{item.count} ({pct}%)</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div style={{ width: `${pct}%` }} className={`h-full ${item.color} rounded-full transition-all duration-500`} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Fila 2: Cotizaciones + Demanda por comuna */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="text-sm font-semibold text-[#0F2547]">Cotizaciones por estado</h2>
            <Link href="/admin/cotizaciones" className="text-xs font-medium text-slate-500 hover:text-[#0F2547]">
              Ver todas →
            </Link>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90 transform">
                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f1f5f9" strokeWidth="10" />
                {segmentosDona.map((seg) => (
                  <circle
                    key={seg.key} cx="50" cy="50" r="40" fill="transparent"
                    stroke={seg.colorHex} strokeWidth="10"
                    strokeDasharray={seg.strokeDasharray} strokeDashoffset={seg.strokeDashoffset}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xl font-bold text-[#0F2547] tabular-nums">{cotizaciones.length}</span>
                <span className="text-[10px] font-medium text-slate-400">total</span>
              </div>
            </div>
            <div className="flex-1 w-full divide-y divide-slate-100">
              {resumenEstadosCotizaciones.map((est) => (
                <div key={est.key} className="flex items-center justify-between text-xs py-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: est.colorHex }} />
                    <span className="font-medium text-slate-700">{est.label}</span>
                  </div>
                  <span className="text-slate-600 font-medium tabular-nums">{est.cantidad} ({est.porcentaje}%)</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="text-sm font-semibold text-[#0F2547]">Demanda por comuna</h2>
            <span className="text-xs text-slate-500">Top 5 zonas</span>
          </div>
          {demandaPorComuna.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">Sin cotizaciones registradas.</div>
          ) : (
            <div className="space-y-3.5">
              {demandaPorComuna.slice(0, 5).map((item) => (
                <div key={item.comuna} className="space-y-1.5">
                  <div className="flex justify-between items-baseline text-xs">
                    <span className="font-semibold text-slate-800">{item.comuna}</span>
                    <span className="text-slate-500 tabular-nums">
                      <strong className="text-slate-800">{item.cantidad}</strong> cot. · {item.promedioKwh} kWh/mes prom.
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div style={{ width: `${item.porcentajeBarra}%` }} className="h-full bg-[#0F2547] rounded-full transition-all duration-500" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Fila 3: Inventario + Capital por categoría */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col justify-between gap-5">
          <div>
            <p className="text-xs font-medium text-slate-500">Valor en bodega</p>
            <p className="text-2xl font-bold text-[#0F2547] tracking-tight tabular-nums mt-1">
              {cargando ? "—" : formatearMoneda(metricas.valor_inventario)}
            </p>
            <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-slate-100">
              <div>
                <span className="text-xs text-slate-500 block">Unidades</span>
                <span className="text-base font-bold text-slate-900 tabular-nums">{metricas.total_unidades_stock}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Productos</span>
                <span className="text-base font-bold text-slate-900 tabular-nums">{metricas.total_productos}</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
              <span>Stock bajo (≤ 3 un.)</span>
              <span className="text-slate-500 tabular-nums">{productosStockCritico.length}</span>
            </div>
            {productosStockCritico.length === 0 ? (
              <p className="text-xs text-emerald-700">Sin quiebres de stock.</p>
            ) : (
              <div className="divide-y divide-slate-100 max-h-32 overflow-y-auto">
                {productosStockCritico.slice(0, 4).map((prod) => (
                  <div key={prod.id} className="flex justify-between items-center text-xs py-1.5">
                    <span className="text-slate-700 truncate pr-2">{prod.nombre}</span>
                    <span className="font-semibold text-amber-700 tabular-nums shrink-0">{prod.stock} un.</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="text-sm font-semibold text-[#0F2547]">Capital por categoría</h2>
            <span className="text-xs text-slate-500 tabular-nums">{categorias.length} categorías</span>
          </div>
          {distribucionCategorias.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">Cargando categorías...</div>
          ) : (
            <div className="space-y-4">
              {distribucionCategorias.map((cat) => (
                <div key={cat.id} className="space-y-1.5">
                  <div className="flex justify-between items-baseline gap-2 text-xs">
                    <div>
                      <span className="font-semibold text-slate-800">{cat.nombre}</span>
                      <span className="text-slate-400 ml-2">{cat.cantidadProductos} prod. · {cat.stockTotal} un.</span>
                    </div>
                    <div className="text-right tabular-nums shrink-0">
                      <span className="font-bold text-slate-900">{formatearMoneda(cat.valorInventario)}</span>
                      <span className="text-slate-400 ml-2">{cat.porcentajeValor}%</span>
                    </div>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div style={{ width: `${Math.max(cat.porcentajeValor, 3)}%` }} className="h-full bg-slate-700 rounded-full transition-all duration-500" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tabla de pedidos */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 p-5 border-b border-slate-200">
          <div className="flex items-baseline gap-2">
            <h2 className="text-sm font-semibold text-[#0F2547]">Últimos pedidos</h2>
            <span className="text-xs text-slate-400 tabular-nums">({pedidos.length})</span>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-60">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text" value={filtroBusqueda} onChange={(e) => setFiltroBusqueda(sanitizeSearch(e.target.value))}
                placeholder="Buscar cliente u orden..."
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 text-xs rounded-lg focus:outline-none focus:border-[#0F2547]"
              />
            </div>
            <select
              value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 text-xs rounded-lg font-medium text-slate-700 focus:outline-none focus:border-[#0F2547]"
            >
              <option value="todos">Todos los estados</option>
              <option value="pendiente">Pendiente</option>
              <option value="confirmado">Confirmado</option>
              <option value="enviado">Enviado</option>
              <option value="entregado">Entregado</option>
              <option value="cancelado">Cancelado</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-137.5 text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[11px] font-semibold">
                <th className="py-2.5 px-5">Orden</th>
                <th className="py-2.5 px-4">Cliente</th>
                <th className="py-2.5 px-4">Contacto</th>
                <th className="py-2.5 px-4">Fecha</th>
                <th className="py-2.5 px-4 text-right">Total</th>
                <th className="py-2.5 px-5 text-right">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {cargando ? (
                <tr><td colSpan={6} className="py-8 text-center text-xs text-slate-400">Cargando pedidos...</td></tr>
              ) : pedidosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    <FiShoppingBag className="w-6 h-6 mx-auto mb-2 text-slate-300" />
                    <span>No hay pedidos con este filtro</span>
                  </td>
                </tr>
              ) : (
                pedidosPaginados.map((p) => {
                  const opciones = TRANSICIONES_PEDIDO[p.estado] || [];
                  const badgeColor = BADGE_PEDIDO[p.estado] || BADGE_PEDIDO.pendiente;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-5 font-mono font-semibold text-[#0F2547]">#{p.id}</td>
                      <td className="py-3 px-4 font-medium text-slate-800">{p.cliente}</td>
                      <td className="py-3 px-4 text-slate-500">
                        <div>{p.email}</div>
                        {p.telefono && <div className="text-[11px] text-slate-400">{p.telefono}</div>}
                      </td>
                      <td className="py-3 px-4 text-slate-500 tabular-nums whitespace-nowrap">{p.fecha ? p.fecha.slice(0, 10) : "—"}</td>
                      <td className="py-3 px-4 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatearMoneda(p.monto_total)}
                      </td>
                      <td className="py-3 px-5 text-right">
                        {opciones.length > 0 ? (
                          <select
                            disabled={actualizando} value={p.estado}
                            onChange={(e) => handleCambiarEstadoPedido(p.id, e.target.value)}
                            className={`w-28 px-2 py-1 rounded-md font-semibold text-[11px] capitalize text-center border cursor-pointer focus:outline-none ${badgeColor}`}
                          >
                            <option value={p.estado} className="bg-white text-slate-800 font-medium">{p.estado}</option>
                            {opciones.map((sig) => <option key={sig} value={sig} className="bg-white text-slate-800 font-medium">→ {sig}</option>)}
                          </select>
                        ) : (
                          <span className={`inline-block px-2.5 py-1 rounded-md text-[11px] font-semibold capitalize border ${badgeColor}`}>
                            {p.estado}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <Paginacion total={pedidosFiltrados.length} pagina={paginaSegura} porPagina={POR_PAGINA} onChange={setPagina} />
      </div>
    </div>
  );
}
