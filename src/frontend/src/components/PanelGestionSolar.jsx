"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

import api from "@/src/services/api";
import { useCart } from "@/src/context/CartContext";
import useAutoRefresh from "@/src/hooks/useAutoRefresh";
import { nuevaClave, mensajeError } from "@/src/utils/solicitudes";
import { sanitizePhone, sanitizeText } from "@/src/utils/validations";
import {
  BADGE_COTIZACION,
  COMUNAS_COBERTURA,
  DIAS_SEMANA,
  NOMBRES_MESES,
  formatearFechaHora,
  generarDiasCalendario,
  obtenerFechaKey,
  obtenerHoraTexto,
} from "@/src/utils/formatters";

<<<<<<< HEAD
const pesos = (valor) =>
=======
const COMUNAS_COBERTURA = [
  "Valparaíso",
  "Viña del Mar",
  "Concón",
  "Quilpué",
  "Villa Alemana",
];

const DIAS_SEMANA_AGENDA = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

const NOMBRES_MESES_AGENDA = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

const normalizarFecha = valor => {
  if (!valor) return null;
  const texto = String(valor);
  const tieneZona = /Z|[+-]\d{2}:?\d{2}$/.test(texto);
  return new Date(texto.includes("T") && !tieneZona ? `${texto}Z` : texto);
};

const obtenerFechaKey = valor => {
  const d = valor instanceof Date ? valor : normalizarFecha(valor);
  if (!d) return "";
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
};

const obtenerHoraTexto = valor => {
  const d = normalizarFecha(valor);
  if (!d) return "";
  return d.toLocaleTimeString("es-CL", {
    timeZone: "America/Santiago",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
};

const pesos = valor =>
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
  valor == null
    ? "Sin costos completos"
    : new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP" }).format(valor);

<<<<<<< HEAD
const BOTON =
  "rounded-xl px-5 py-2.5 bg-[#0F2547] text-white font-bold hover:bg-[#00fc82] hover:text-[#0F2547] transition-all shadow-sm hover:shadow-[0_0_20px_rgba(0,252,130,0.4)] disabled:opacity-40 cursor-pointer";
const CAMPO_BASE =
  "mt-1.5 border border-gray-200 focus:border-[#00B4D8] focus:outline-none rounded-xl px-3.5 py-2.5 w-full bg-slate-50/70 placeholder:text-gray-400 placeholder:font-normal transition-colors";
const CAMPO = `${CAMPO_BASE} text-[#0F2547] font-semibold`;
const selectCls = (val) => `${CAMPO_BASE} ${val === "" ? "text-gray-400 font-normal" : "text-[#0F2547] font-semibold"}`;
const accionBtnCls = (activa, extra = "px-5") =>
  `rounded-xl ${extra} py-2.5 font-bold transition-all ${
    activa
      ? "bg-[#00fc82] text-[#0F2547] border border-[#00fc82] shadow-[0_0_20px_rgba(0,252,130,0.5)]"
      : "bg-[#0F2547] text-white border border-white/25 hover:border-[#00fc82] hover:text-[#00fc82] shadow-md"
  }`;

const NAV_TABS = [
  { href: "/cotizador", key: "cotizador", label: "Cotizador" },
  { href: "/mis-cotizaciones", key: "cotizaciones", label: "Mis cotizaciones" },
  { href: "/agenda", key: "agenda", label: "Agenda" },
];

const FORM_INICIAL = {
  consumo_kwh_mensual: "",
  comuna: "",
  objetivo_sistema: "",
  tipo_red: "",
  hsp: "",
  presupuesto_max_clp: "",
  superficie_disponible_m2: "",
};

const RESERVA_INICIAL = { turno_id: "", direccion: "", comuna: "", telefono: "" };
=======
const fecha = valor => {
  const d = normalizarFecha(valor);
  if (!d) return "";
  return d.toLocaleString("es-CL", {
    timeZone: "America/Santiago",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
};

const boton =
  "rounded-xl px-5 py-2.5 bg-[#0F2547] text-white font-bold hover:bg-[#00fc82] hover:text-[#0F2547] transition-all shadow-sm hover:shadow-[0_0_20px_rgba(0,252,130,0.4)] disabled:opacity-40 cursor-pointer";

const campoBase =
  "mt-1.5 border border-gray-200 focus:border-[#00B4D8] focus:outline-none rounded-xl px-3.5 py-2.5 w-full bg-slate-50/70 placeholder:text-gray-400 placeholder:font-normal transition-colors";

const campo = `${campoBase} text-[#0F2547] font-semibold`;

const campoSeleccion = valor =>
  `${campoBase} ${
    valor === "" ? "text-gray-400 font-normal" : "text-[#0F2547] font-semibold"
  }`;

const claseOpcion = "text-[#0F2547] font-medium";
const etiqueta = "block text-sm font-bold text-[#0F2547]";
const titulo = "text-2xl md:text-3xl font-bold text-[#0F2547]";
const tarjeta = "rounded-2xl bg-white border border-gray-200 p-5 shadow-xs";

const siguientes = {
  pendiente: ["confirmado", "cancelado"],
  confirmado: ["enviado", "cancelado"],
  enviado: ["entregado"],
};

const coloresEstado = {
  aprobada: "bg-emerald-50 text-emerald-800 border-emerald-200",
  aceptada: "bg-emerald-50 text-emerald-800 border-emerald-200",
  entregado: "bg-emerald-50 text-emerald-800 border-emerald-200",
  confirmada: "bg-emerald-50 text-emerald-800 border-emerald-200",
  rechazada: "bg-red-50 text-red-800 border-red-200",
  cancelada: "bg-red-50 text-red-800 border-red-200",
  cancelado: "bg-red-50 text-red-800 border-red-200",
  contactado: "bg-blue-50 text-blue-800 border-blue-200",
  enviado: "bg-indigo-50 text-indigo-800 border-indigo-200",
  confirmado: "bg-sky-50 text-sky-800 border-sky-200",
  pendiente: "bg-amber-50 text-amber-800 border-amber-200",
};

const navegacion = [
  { href: "/cotizador", vista: "cotizador", texto: "Cotizador" },
  { href: "/mis-cotizaciones", vista: "cotizaciones", texto: "Mis cotizaciones" },
  { href: "/agenda", vista: "agenda", texto: "Agenda" },
  { href: "/mis-pedidos", vista: "pedidos", texto: "Mis pedidos" },
];

const formularioInicial = {
  consumo_kwh_mensual: "",
  comuna: "",
  objetivo_sistema: "",
  tipo_red: "",
  hsp: "",
  presupuesto_max_clp: "",
  superficie_disponible_m2: "",
};

const reservaInicial = {
  turno_id: "",
  direccion: "",
  comuna: "",
  telefono: "",
};

function Estado({ valor }) {
  return (
    <span
      className={`text-xs font-semibold capitalize px-2.5 py-0.5 rounded-md border ${
        coloresEstado[valor] || coloresEstado.pendiente
      }`}
    >
      {valor}
    </span>
  );
}
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)

export default function PanelGestionSolar({ vista = "cotizador" }) {
  const { carrito, agregarAlCarrito } = useCart();

  const [perfil, setPerfil] = useState(null);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [ocupado, setOcupado] = useState(false);

<<<<<<< HEAD
  const [form, setForm] = useState(FORM_INICIAL);
=======
  const [form, setForm] = useState(formularioInicial);
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
  const [resultado, setResultado] = useState(null);
  const [guardada, setGuardada] = useState(null);
  const [accionResultado, setAccionResultado] = useState(null);
  const [cotizaciones, setCotizaciones] = useState([]);

  const [turnos, setTurnos] = useState([]);
  const [citas, setCitas] = useState([]);
  const [destinos, setDestinos] = useState({});
  const [mesAgenda, setMesAgenda] = useState(() => {
<<<<<<< HEAD
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [fechaAgendaKey, setFechaAgendaKey] = useState("");
  const [reserva, setReserva] = useState(RESERVA_INICIAL);
=======
    const hoy = new Date();
    return new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  });
  const [fechaAgendaKey, setFechaAgendaKey] = useState("");
  const [reserva, setReserva] = useState(reservaInicial);

  const [pedidos, setPedidos] = useState([]);
  const [stats, setStats] = useState(null);
  const [productos, setProductos] = useState([]);
  const [costo, setCosto] = useState({ producto_id: "", costo_unitario: "" });
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)

  const solicitud = useRef(null);
  const bloqueo = useRef(false);

  const mostrarError = useCallback((e) => {
    setError(e.response || e.request ? mensajeError(e) : e.message || "No se pudo completar la operación.");
  }, []);

  const cargar = useCallback(async () => {
    if (vista === "agenda") {
      setTurnos((await api.get("/agenda/disponibles")).data);
    }

    if (!localStorage.getItem("token")) {
      setPerfil(null);
      setCitas([]);
      setCotizaciones([]);
<<<<<<< HEAD
      if (vista === "cotizaciones") throw new Error("Inicia sesión desde el menú.");
=======
      setStats(null);
      setProductos([]);

      if (["cotizaciones", "pedidos", "admin"].includes(vista)) {
        throw new Error("Inicia sesión desde el menú.");
      }
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
      return;
    }

    const usuario = (await api.get("/usuarios/me")).data;
    setPerfil(usuario);

    if (vista === "cotizaciones") {
      setCotizaciones((await api.get("/cotizaciones/mis-cotizaciones")).data);
<<<<<<< HEAD
    } else if (vista === "agenda") {
      setCitas((await api.get("/agenda/mis-citas")).data);
=======
    }

    if (vista === "pedidos") {
      setPedidos((await api.get("/pedidos/mis-pedidos")).data);
    }

    if (vista === "agenda") {
      setCitas((await api.get("/agenda/mis-citas")).data);
    }

    if (vista === "admin") {
      const [resStats, resPedidos, resCotizaciones, resProductos] =
        await Promise.all([
          api.get("/pedidos/stats"),
          api.get("/pedidos/"),
          api.get("/cotizaciones/"),
          api.get("/productos/"),
        ]);

      setStats(resStats.data);
      setPedidos(resPedidos.data);
      setCotizaciones(resCotizaciones.data);
      setProductos(resProductos.data);
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
    }
  }, [vista]);

  useEffect(() => {
    const refrescar = () => cargar().catch(mostrarError);
    refrescar();
    window.addEventListener("auth-change", refrescar);
    return () => window.removeEventListener("auth-change", refrescar);
  }, [cargar, mostrarError]);

<<<<<<< HEAD
  useAutoRefresh(
    () => cargar().catch(() => {}),
    vista === "agenda" ? 15000 : 30000,
    vista === "agenda" || vista === "cotizaciones"
  );
=======
    const timer = vista === "agenda" ? setInterval(refrescar, 15000) : null;

    return () => {
      window.removeEventListener("auth-change", refrescar);
      if (timer) clearInterval(timer);
    };
  }, [cargar, vista, mostrarError]);
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)

  async function ejecutar(funcion, mensaje = "", refrescar = true) {
    if (bloqueo.current) return;
    bloqueo.current = true;
    setOcupado(true);
    setError("");
    setAviso("");
    try {
      await funcion();
      if (refrescar) await cargar();
      setAviso(mensaje);
    } catch (e) {
      mostrarError(e);
    } finally {
      bloqueo.current = false;
      setOcupado(false);
    }
  }

  const abrirLogin = () => window.dispatchEvent(new Event("open-auth-modal"));

  function cambiarCampo(nombre, valor) {
<<<<<<< HEAD
    setForm((anterior) => ({ ...anterior, [nombre]: valor }));
=======
    setForm(anterior => ({ ...anterior, [nombre]: valor }));
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
    setResultado(null);
    setGuardada(null);
    setAccionResultado(null);
    setError("");
    setAviso("");
  }

  function agregar(recomendacion, cotizacionId) {
<<<<<<< HEAD
    if (carrito.some((p) => Number(p.id) === Number(recomendacion.producto_id))) {
=======
    const existe = carrito.some(
      producto => Number(producto.id) === Number(recomendacion.producto_id)
    );

    if (existe) {
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
      setError("Ese kit ya está en el carrito. Retíralo antes de añadir esta cotización.");
      return;
    }
    agregarAlCarrito({
      id: recomendacion.producto_id,
      nombre: recomendacion.nombre,
      precio: recomendacion.precio_clp,
      stock: recomendacion.stock,
      es_kit: true,
      imagen_url: recomendacion.imagen_url || "",
      cotizacion_id: cotizacionId || null,
    });
    setError("");
    setAviso("Kit añadido al carrito.");
  }

  function recomendar(e) {
    e.preventDefault();
    if (bloqueo.current) return;

    if (!localStorage.getItem("token")) {
      setError("Inicia sesión para recomendar y guardar tu cotización.");
      setAviso("");
      abrirLogin();
      return;
    }

    const datos = {
      ...form,
      comuna: form.comuna.trim(),
      consumo_kwh_mensual: Number(form.consumo_kwh_mensual),
      hsp: Number(form.hsp),
      cobertura_objetivo: 1,
<<<<<<< HEAD
      presupuesto_max_clp: form.presupuesto_max_clp === "" ? null : Number(form.presupuesto_max_clp),
      superficie_disponible_m2: form.superficie_disponible_m2 === "" ? null : Number(form.superficie_disponible_m2),
=======
      presupuesto_max_clp:
        form.presupuesto_max_clp === "" ? null : Number(form.presupuesto_max_clp),
      superficie_disponible_m2:
        form.superficie_disponible_m2 === "" ? null : Number(form.superficie_disponible_m2),
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
    };

    if (!COMUNAS_COBERTURA.includes(datos.comuna)) {
      setError("Selecciona una comuna de la lista.");
      return;
    }

    ejecutar(
      async () => {
        setResultado(null);
        setGuardada(null);
        setAccionResultado(null);
<<<<<<< HEAD
        if (!solicitud.current || JSON.stringify(solicitud.current.datos) !== JSON.stringify(datos)) {
          solicitud.current = { clave: nuevaClave(), datos };
        }
=======

        if (
          !solicitud.current ||
          JSON.stringify(solicitud.current.datos) !== JSON.stringify(datos)
        ) {
          solicitud.current = { clave: nuevaClave(), datos };
        }

>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
        const { data } = await api.post("/cotizaciones/guardar", solicitud.current);
        setGuardada(data);
        setResultado(data.resultado);
      },
      "Cotización guardada. Puedes verla en Mis cotizaciones.",
      false
    );
  }

<<<<<<< HEAD
  const turnosPorFecha = useMemo(() => {
    const mapa = {};
    for (const t of turnos) {
      const key = obtenerFechaKey(t.inicio);
      if (!mapa[key]) mapa[key] = [];
      mapa[key].push({ ...t, hora: obtenerHoraTexto(t.inicio) });
    }
    return mapa;
  }, [turnos]);

  const fechaActivaAgenda = useMemo(() => {
    if (fechaAgendaKey && turnosPorFecha[fechaAgendaKey]?.length) return fechaAgendaKey;
    return Object.keys(turnosPorFecha).sort()[0] || obtenerFechaKey(new Date());
  }, [fechaAgendaKey, turnosPorFecha]);

  const diasCalendarioAgenda = useMemo(() => generarDiasCalendario(mesAgenda), [mesAgenda]);
  const tabs = perfil?.rol_id === 1
    ? [...NAV_TABS, { href: "/admin", key: "admin", label: "Administración" }]
    : NAV_TABS;

  return (
    <main className="max-w-5xl mx-auto p-4 md:p-6 space-y-6 text-[#0F2547]">
      <nav className="flex flex-wrap items-center gap-1.5 sm:gap-2 p-1.5 sm:p-2 rounded-2xl bg-white/80 backdrop-blur-md border border-gray-200/80 shadow-xs">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={tab.href}
            className={`px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              vista === tab.key
=======
  function reservarVisita(e) {
    e.preventDefault();

    ejecutar(async () => {
      await api.post("/agenda/", {
        ...reserva,
        turno_id: Number(reserva.turno_id),
      });
      setReserva(reservaInicial);
    }, "Visita confirmada.");
  }

  function guardarCosto(e) {
    e.preventDefault();

    ejecutar(
      () => api.put(`/costos/${costo.producto_id}`, {
        costo_unitario: Number(costo.costo_unitario),
      }),
      "Costo guardado."
    );
  }

  const turnosPorFecha = useMemo(() => {
    const mapa = {};
    for (const turno of turnos) {
      const key = obtenerFechaKey(turno.inicio);
      if (!mapa[key]) mapa[key] = [];
      mapa[key].push({ ...turno, hora: obtenerHoraTexto(turno.inicio) });
    }
    return mapa;
  }, [turnos]);

  const fechaActivaAgenda = useMemo(() => {
    if (fechaAgendaKey && turnosPorFecha[fechaAgendaKey]?.length) {
      return fechaAgendaKey;
    }
    const fechasConCupo = Object.keys(turnosPorFecha).sort();
    return fechasConCupo[0] || obtenerFechaKey(new Date());
  }, [fechaAgendaKey, turnosPorFecha]);

  const diasCalendarioAgenda = useMemo(() => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const year = mesAgenda.getFullYear();
    const month = mesAgenda.getMonth();
    const primerDia = (new Date(year, month, 1).getDay() + 6) % 7;
    const totalDias = new Date(year, month + 1, 0).getDate();
    const celdas = Array(primerDia).fill(null);

    for (let dia = 1; dia <= totalDias; dia++) {
      const diaCalendario = new Date(year, month, dia);
      celdas.push({
        dia,
        key: obtenerFechaKey(diaCalendario),
        esPasado: diaCalendario < hoy,
      });
    }
    return celdas;
  }, [mesAgenda]);

  const tabs = perfil?.rol_id === 1
    ? [...navegacion, { href: "/admin", vista: "admin", texto: "Administración" }]
    : navegacion;

  const turnosDelDia = turnosPorFecha[fechaActivaAgenda] || [];

  function claseAccion(accion) {
    return `rounded-xl px-5 py-2.5 font-bold transition-all ${
      accionResultado === accion
        ? "bg-[#00fc82] text-[#0F2547] border border-[#00fc82] shadow-[0_0_20px_rgba(0,252,130,0.5)]"
        : "bg-[#0F2547] text-white border border-white/25 hover:border-[#00fc82] hover:text-[#00fc82] shadow-md"
    }`;
  }

  return (
    <main className="max-w-5xl mx-auto p-4 md:p-6 space-y-6 text-[#0F2547]">
      <nav className="flex flex-wrap items-center gap-2 p-2 rounded-2xl bg-white/80 backdrop-blur-md border border-gray-200/80 shadow-xs">
        {tabs.map(tab => (
          <Link
            key={tab.href}
            href={tab.href}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              vista === tab.vista
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                ? "bg-linear-to-r from-[#09203F] to-[#00B4D8] text-white shadow-sm"
                : "text-[#0F2547] hover:bg-slate-100"
            }`}
          >
<<<<<<< HEAD
            {tab.label}
=======
            {tab.texto}
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
          </Link>
        ))}
      </nav>

      {error && (
        <p role="alert" className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm font-semibold shadow-xs">
          {error}
        </p>
      )}
      {aviso && (
        <p role="status" className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold shadow-xs">
          {aviso}
        </p>
      )}

      {vista === "cotizador" && (
        <div className="space-y-6">
          <div>
<<<<<<< HEAD
            <h1 className="text-2xl md:text-3xl font-bold text-[#0F2547]">Cotizador solar KNN</h1>
            <p className="mt-1 text-sm md:text-base text-gray-600">
              Prototipo con datos simulados. HSP es un supuesto editable; no se calcula desde tu comuna. Requiere revisión técnica.
=======
            <h1 className={titulo}>Cotizador solar</h1>
            <p className="mt-1 text-sm md:text-base text-gray-600">
              Prototipo con datos simulados. HSP es un supuesto editable; no se calcula
              desde tu comuna. Requiere revisión técnica.
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
            </p>
          </div>

          {!perfil && (
<<<<<<< HEAD
            <div className="rounded-2xl p-5 bg-white border border-gray-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-gray-700">
                Para guardar tu cotización debes iniciar sesión. Los datos que completes se conservarán mientras permanezcas en esta página.
              </p>
              <button type="button" className={`${BOTON} shrink-0`} onClick={abrirLogin}>
=======
            <div className={`${tarjeta} flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
              <p className="text-sm text-gray-700">
                Para guardar tu cotización debes iniciar sesión. Los datos que completes
                se conservarán mientras permanezcas en esta página.
              </p>
              <button type="button" className={`${boton} shrink-0`} onClick={abrirLogin}>
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                Iniciar sesión o registrarse
              </button>
            </div>
          )}

<<<<<<< HEAD
          <form onSubmit={recomendar} className="bg-white/95 backdrop-blur-xl rounded-3xl border border-gray-200/80 p-6 md:p-10 shadow-xl">
            <fieldset disabled={ocupado} className="grid md:grid-cols-2 gap-6">
              <label className="block text-sm font-bold text-[#0F2547]">
                Consumo mensual kWh
                <input
                  required name="consumo_kwh_mensual" type="number" min="30" max="1500" step="0.1"
                  placeholder="Ej: 350" className={CAMPO} value={form.consumo_kwh_mensual}
                  onChange={(e) => cambiarCampo("consumo_kwh_mensual", e.target.value)}
                />
              </label>

              <label className="block text-sm font-bold text-[#0F2547]">
                Comuna
                <select required name="comuna" className={selectCls(form.comuna)} value={form.comuna} onChange={(e) => cambiarCampo("comuna", e.target.value)}>
                  <option value="" disabled>Selecciona tu comuna</option>
                  {COMUNAS_COBERTURA.map((c) => (
                    <option key={c} value={c} className="text-[#0F2547] font-medium">{c}</option>
=======
          <form
            onSubmit={recomendar}
            className="bg-white/95 backdrop-blur-xl rounded-3xl border border-gray-200/80 p-6 md:p-10 shadow-xl"
          >
            <fieldset disabled={ocupado} className="grid md:grid-cols-2 gap-6">
              <label className={etiqueta}>
                Consumo mensual kWh
                <input
                  required
                  name="consumo_kwh_mensual"
                  type="number"
                  min="30"
                  max="1500"
                  step="0.1"
                  placeholder="Ej: 350"
                  className={campo}
                  value={form.consumo_kwh_mensual}
                  onChange={e => cambiarCampo("consumo_kwh_mensual", e.target.value)}
                />
              </label>

              <label className={etiqueta}>
                Comuna
                <select
                  required
                  name="comuna"
                  className={campoSeleccion(form.comuna)}
                  value={form.comuna}
                  onChange={e => cambiarCampo("comuna", e.target.value)}
                >
                  <option value="" disabled>Selecciona tu comuna</option>
                  {COMUNAS_COBERTURA.map(comuna => (
                    <option key={comuna} value={comuna} className={claseOpcion}>
                      {comuna}
                    </option>
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                  ))}
                </select>
              </label>

<<<<<<< HEAD
              <label className="block text-sm font-bold text-[#0F2547]">
                Sistema
                <select required name="objetivo_sistema" className={selectCls(form.objetivo_sistema)} value={form.objetivo_sistema} onChange={(e) => cambiarCampo("objetivo_sistema", e.target.value)}>
                  <option value="" disabled>Selecciona un sistema</option>
                  <option value="ahorro_red" className="text-[#0F2547] font-medium">On-Grid</option>
                  <option value="hibrido" className="text-[#0F2547] font-medium">Híbrido</option>
                  <option value="off_grid" className="text-[#0F2547] font-medium">Off-Grid</option>
                </select>
              </label>

              <label className="block text-sm font-bold text-[#0F2547]">
                Tipo de red
                <select required name="tipo_red" className={selectCls(form.tipo_red)} value={form.tipo_red} onChange={(e) => cambiarCampo("tipo_red", e.target.value)}>
                  <option value="" disabled>Selecciona el tipo de red</option>
                  <option value="monofasico" className="text-[#0F2547] font-medium">Monofásica</option>
                  <option value="trifasico" className="text-[#0F2547] font-medium">Trifásica: requiere evaluación</option>
                </select>
              </label>

              <label className="block text-sm font-bold text-[#0F2547]">
                Horas solares pico
                <input
                  required name="hsp" type="number" min="2" max="7" step="0.1"
                  placeholder="Ej: 4.8" className={CAMPO} value={form.hsp}
                  onChange={(e) => cambiarCampo("hsp", e.target.value)}
                />
              </label>

              <label className="block text-sm font-bold text-[#0F2547]">
                Presupuesto máximo CLP, opcional
                <input
                  name="presupuesto_max_clp" type="number" min="1" step="1"
                  placeholder="Ej: 3800000" className={CAMPO} value={form.presupuesto_max_clp}
                  onChange={(e) => cambiarCampo("presupuesto_max_clp", e.target.value)}
                />
              </label>

              <label className="block text-sm font-bold text-[#0F2547] md:col-span-2">
                Superficie disponible m², opcional
                <input
                  name="superficie_disponible_m2" type="number" min="0.1" step="0.1"
                  placeholder="Ej: 25" className={CAMPO} value={form.superficie_disponible_m2}
                  onChange={(e) => cambiarCampo("superficie_disponible_m2", e.target.value)}
=======
              <label className={etiqueta}>
                Sistema
                <select
                  required
                  name="objetivo_sistema"
                  className={campoSeleccion(form.objetivo_sistema)}
                  value={form.objetivo_sistema}
                  onChange={e => cambiarCampo("objetivo_sistema", e.target.value)}
                >
                  <option value="" disabled>Selecciona un sistema</option>
                  <option value="ahorro_red" className={claseOpcion}>On-Grid</option>
                  <option value="hibrido" className={claseOpcion}>Híbrido</option>
                  <option value="off_grid" className={claseOpcion}>Off-Grid</option>
                </select>
              </label>

              <label className={etiqueta}>
                Tipo de red
                <select
                  required
                  name="tipo_red"
                  className={campoSeleccion(form.tipo_red)}
                  value={form.tipo_red}
                  onChange={e => cambiarCampo("tipo_red", e.target.value)}
                >
                  <option value="" disabled>Selecciona el tipo de red</option>
                  <option value="monofasico" className={claseOpcion}>Monofásica</option>
                  <option value="trifasico" className={claseOpcion}>
                    Trifásica: requiere evaluación
                  </option>
                </select>
              </label>

              <label className={etiqueta}>
                Horas solares pico
                <input
                  required
                  name="hsp"
                  type="number"
                  min="2"
                  max="7"
                  step="0.1"
                  placeholder="Ej: 4.8"
                  className={campo}
                  value={form.hsp}
                  onChange={e => cambiarCampo("hsp", e.target.value)}
                />
              </label>

              <label className={etiqueta}>
                Presupuesto máximo CLP, opcional
                <input
                  name="presupuesto_max_clp"
                  type="number"
                  min="1"
                  step="1"
                  placeholder="Ej: 3800000"
                  className={campo}
                  value={form.presupuesto_max_clp}
                  onChange={e => cambiarCampo("presupuesto_max_clp", e.target.value)}
                />
              </label>

              <label className={`${etiqueta} md:col-span-2`}>
                Superficie disponible m², opcional
                <input
                  name="superficie_disponible_m2"
                  type="number"
                  min="0.1"
                  step="0.1"
                  placeholder="Ej: 25"
                  className={campo}
                  value={form.superficie_disponible_m2}
                  onChange={e => cambiarCampo("superficie_disponible_m2", e.target.value)}
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                />
              </label>

              <div className="md:col-span-2 pt-2">
                <button
                  type="submit"
<<<<<<< HEAD
                  className="w-full md:w-auto md:min-w-56 rounded-xl px-6 sm:px-8 py-3.5 bg-linear-to-r from-[#09203F] to-[#00B4D8] text-white font-extrabold hover:from-[#00fc82] hover:to-[#00fc82] hover:text-[#0F2547] transition-all shadow-lg hover:shadow-[0_0_25px_rgba(0,252,130,0.5)] inline-flex items-center justify-center gap-2.5 disabled:opacity-40 disabled:cursor-wait cursor-pointer"
                  disabled={ocupado}
                  aria-busy={ocupado}
=======
                  disabled={ocupado}
                  aria-busy={ocupado}
                  className="w-full md:w-auto min-w-56 rounded-xl px-8 py-3.5 bg-linear-to-r from-[#09203F] to-[#00B4D8] text-white font-extrabold hover:from-[#00fc82] hover:to-[#00fc82] hover:text-[#0F2547] transition-all shadow-lg hover:shadow-[0_0_25px_rgba(0,252,130,0.5)] inline-flex items-center justify-center gap-2.5 disabled:opacity-40 disabled:cursor-wait cursor-pointer"
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                >
                  {ocupado && (
                    <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  )}
                  <span aria-live="polite">{ocupado ? "Cotizando…" : "Recomendar"}</span>
                </button>
              </div>
            </fieldset>
          </form>

          {resultado && (
            <article className="rounded-3xl bg-linear-to-br from-[#09203F] to-[#00B4D8] p-6 md:p-10 text-white shadow-2xl border border-[#00fc82]/40 space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/15 pb-5">
                <div>
                  {guardada && (
                    <p className="inline-block text-xs font-extrabold uppercase tracking-wider bg-[#00fc82] text-[#0F2547] px-3 py-1 rounded-full mb-2">
                      Cotización #{guardada.id} guardada
                    </p>
                  )}
<<<<<<< HEAD
                  <h2 className="text-2xl md:text-3xl font-extrabold text-white">{resultado.nombre}</h2>
                </div>
                <div className="md:text-right">
                  <p className="text-2xl md:text-3xl font-extrabold text-[#00fc82]">{pesos(resultado.precio_clp)}</p>
=======
                  <h2 className="text-2xl md:text-3xl font-extrabold text-white">
                    {resultado.nombre}
                  </h2>
                </div>
                <div className="md:text-right">
                  <p className="text-2xl md:text-3xl font-extrabold text-[#00fc82]">
                    {pesos(resultado.precio_clp)}
                  </p>
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                  <p className="text-xs text-gray-200 font-medium">Stock: {resultado.stock}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs">
                  <p className="text-xs uppercase tracking-wider text-gray-200 mb-1">Ubicación</p>
                  <p className="text-base font-bold text-white">
                    <strong>Comuna:</strong> {guardada?.comuna || resultado.comuna}
                  </p>
                </div>
<<<<<<< HEAD
                <div className="p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs">
                  <p className="text-xs uppercase tracking-wider text-gray-200 mb-1">Dimensionamiento</p>
                  <p className="text-base font-bold text-white">
                    {resultado.cantidad_paneles} paneles · {resultado.potencia_kwp} kWp · Superficie: {resultado.superficie_estimada_m2} m²
                  </p>
                </div>
=======

                <div className="p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs">
                  <p className="text-xs uppercase tracking-wider text-gray-200 mb-1">Dimensionamiento</p>
                  <p className="text-base font-bold text-white">
                    {resultado.cantidad_paneles} paneles · {resultado.potencia_kwp} kWp
                    {" · "}Superficie: {resultado.superficie_estimada_m2} m²
                  </p>
                </div>

>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                <div className="p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs">
                  <p className="text-xs uppercase tracking-wider text-gray-200 mb-1">Producción</p>
                  <p className="text-base font-bold text-white">
                    Energía mensual estimada: {resultado.energia_mensual_estimada_kwh} kWh
                  </p>
                </div>
              </div>

              {(resultado.advertencias || []).length > 0 && (
                <ul className="p-4 rounded-2xl bg-black/20 border border-white/10 space-y-1.5 text-sm text-gray-100">
<<<<<<< HEAD
                  {resultado.advertencias.map((adv) => <li key={adv}>• {adv}</li>)}
=======
                  {resultado.advertencias.map(advertencia => (
                    <li key={advertencia}>• {advertencia}</li>
                  ))}
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                </ul>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {guardada && (
<<<<<<< HEAD
                  <Link href="/mis-cotizaciones" onClick={() => setAccionResultado("ver")} className={accionBtnCls(accionResultado === "ver")}>
=======
                  <Link
                    href="/mis-cotizaciones"
                    onClick={() => setAccionResultado("ver")}
                    className={claseAccion("ver")}
                  >
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                    Ver cotización guardada #{guardada.id}
                  </Link>
                )}
                <button
                  type="button"
                  disabled={ocupado}
<<<<<<< HEAD
                  onClick={() => { setAccionResultado("carrito"); agregar(resultado, guardada?.id); }}
                  className={`${accionBtnCls(accionResultado === "carrito", "px-6")} cursor-pointer disabled:opacity-40`}
                >
                  Añadir al carrito
                </button>
                <Link href="/checkout" onClick={() => setAccionResultado("pedido")} className={accionBtnCls(accionResultado === "pedido")}>
=======
                  className={`${claseAccion("carrito")} cursor-pointer disabled:opacity-40`}
                  onClick={() => {
                    setAccionResultado("carrito");
                    agregar(resultado, guardada?.id);
                  }}
                >
                  Añadir al carrito
                </button>

                <Link
                  href="/checkout"
                  onClick={() => setAccionResultado("pedido")}
                  className={claseAccion("pedido")}
                >
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                  Registrar pedido
                </Link>
              </div>
            </article>
          )}
        </div>
      )}

      {vista === "cotizaciones" && (
        <div className="space-y-5">
<<<<<<< HEAD
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-[#0F2547]">Historial de cotizaciones</h1>
            <p className="mt-1 text-sm text-gray-600">El precio y stock se consultan de nuevo al crear el pedido.</p>
          </div>

          <div className="space-y-3">
            {cotizaciones.map((cot) => (
              <article key={cot.id} className="rounded-2xl bg-white border border-gray-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-[#0F2547]">Cotización #{cot.id}</h2>
                    <span className="text-gray-300">·</span>
                    <span className={`text-xs font-semibold capitalize px-2.5 py-0.5 rounded-md border ${BADGE_COTIZACION[cot.estado] || BADGE_COTIZACION.pendiente}`}>
                      {cot.estado}
                    </span>
                    <span className="text-gray-300">·</span>
                    <span className="text-sm font-medium text-gray-600">{cot.consumo_kwh_mensual} kWh/mes</span>
                  </div>
                  <p className="text-sm text-gray-600">
                    <strong className="font-semibold text-[#0F2547]">Comuna:</strong> {cot.comuna || "No registrada"}
                    {cot.fecha_solicitud && (
                      <> · <strong className="font-semibold text-[#0F2547]">Fecha:</strong> {formatearFechaHora(cot.fecha_solicitud)}</>
                    )}
                  </p>
                  {cot.resultado ? (
                    <p className="text-base font-bold text-[#0F2547] pt-0.5">
                      {cot.resultado.nombre} · <span className="text-[#00B4D8]">{pesos(cot.resultado.precio_clp)}</span>
                    </p>
                  ) : (
                    <p className="text-sm text-gray-500">Cotización anterior sin detalle KNN.</p>
                  )}
                </div>
                {cot.resultado && (
                  <button type="button" className={`${BOTON} shrink-0 self-start md:self-center`} onClick={() => agregar(cot.resultado, cot.id)}>
=======
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className={titulo}>Historial de cotizaciones</h1>
              <p className="mt-1 text-sm text-gray-600">
                El precio y stock se consultan de nuevo al crear el pedido.
              </p>
            </div>
            <button
              type="button"
              className={`${boton} shrink-0 self-start sm:self-auto`}
              disabled={ocupado}
              onClick={() => ejecutar(cargar, "Cotizaciones actualizadas.", false)}
            >
              {ocupado ? "Actualizando..." : "Actualizar lista"}
            </button>
          </div>

          <div className="space-y-3">
            {cotizaciones.map(cotizacion => (
              <article
                key={cotizacion.id}
                className={`${tarjeta} flex flex-col md:flex-row md:items-center justify-between gap-4`}
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-[#0F2547]">
                      Cotización #{cotizacion.id}
                    </h2>
                    <span className="text-gray-300">·</span>
                    <Estado valor={cotizacion.estado} />
                    <span className="text-gray-300">·</span>
                    <span className="text-sm font-medium text-gray-600">
                      {cotizacion.consumo_kwh_mensual} kWh/mes
                    </span>
                  </div>

                  <p className="text-sm text-gray-600">
                    <strong>Comuna:</strong> {cotizacion.comuna || "No registrada"}
                    {cotizacion.fecha_solicitud && (
                      <> · <strong>Fecha:</strong> {fecha(cotizacion.fecha_solicitud)}</>
                    )}
                  </p>

                  {cotizacion.resultado ? (
                    <p className="text-base font-bold text-[#0F2547] pt-0.5">
                      {cotizacion.resultado.nombre} ·{" "}
                      <span className="text-[#00B4D8]">
                        {pesos(cotizacion.resultado.precio_clp)}
                      </span>
                    </p>
                  ) : (
                    <p className="text-sm text-gray-500">
                      Cotización anterior sin detalle de la recomendación.
                    </p>
                  )}
                </div>

                {cotizacion.resultado && (
                  <button
                    type="button"
                    className={`${boton} shrink-0 self-start md:self-center`}
                    onClick={() => agregar(cotizacion.resultado, cotizacion.id)}
                  >
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                    Añadir kit al carrito
                  </button>
                )}
              </article>
            ))}
          </div>
        </div>
      )}

      {vista === "agenda" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
<<<<<<< HEAD
              <h1 className="text-2xl md:text-3xl font-bold text-[#0F2547]">Agenda de visita técnica</h1>
              <p className="mt-1 text-sm text-gray-600">
                Solicita una visita en terreno de 1 hora para validar la factibilidad técnica de tu instalación solar.
              </p>
            </div>
            {perfil?.rol_id === 1 && (
              <Link href="/admin/agenda" className="rounded-xl px-4 py-2.5 bg-slate-100 hover:bg-[#0F2547] text-[#0F2547] hover:text-white text-xs font-bold transition-colors self-start sm:self-auto shrink-0">
=======
              <h1 className={titulo}>Agenda de visita técnica</h1>
              <p className="mt-1 text-sm text-gray-600">
                Solicita una visita en terreno de 1 hora para validar la factibilidad
                técnica de tu instalación solar.
              </p>
            </div>
            {perfil?.rol_id === 1 && (
              <Link
                href="/admin/agenda"
                className="rounded-xl px-4 py-2.5 bg-slate-100 hover:bg-[#0F2547] text-[#0F2547] hover:text-white text-xs font-bold transition-colors self-start sm:self-auto shrink-0"
              >
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                Administrar horarios y visitas →
              </Link>
            )}
          </div>

          {!perfil ? (
<<<<<<< HEAD
            <div className="rounded-2xl p-5 bg-white border border-gray-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-gray-700">Debes iniciar sesión para reservar una visita técnica a domicilio.</p>
              <button type="button" className={`${BOTON} shrink-0`} onClick={abrirLogin}>
=======
            <div className={`${tarjeta} flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
              <p className="text-sm text-gray-700">
                Debes iniciar sesión para reservar una visita técnica a domicilio.
              </p>
              <button type="button" className={`${boton} shrink-0`} onClick={abrirLogin}>
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                Iniciar sesión o registrarse
              </button>
            </div>
          ) : (
            <form
              className="bg-white rounded-3xl border border-gray-200/80 p-6 md:p-8 shadow-sm"
<<<<<<< HEAD
              onSubmit={(e) => {
                e.preventDefault();
                ejecutar(async () => {
                  await api.post("/agenda/", { ...reserva, turno_id: Number(reserva.turno_id) });
                  setReserva(RESERVA_INICIAL);
                }, "Visita confirmada.");
              }}
=======
              onSubmit={reservarVisita}
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
            >
              <fieldset disabled={ocupado} className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  <div className="lg:col-span-5 bg-slate-50/80 rounded-2xl border border-gray-200 p-4">
                    <div className="flex items-center justify-between mb-3">
                      <button
                        type="button"
<<<<<<< HEAD
                        onClick={() => setMesAgenda(new Date(mesAgenda.getFullYear(), mesAgenda.getMonth() - 1, 1))}
                        className="px-2.5 py-1 rounded-lg hover:bg-gray-200/70 text-[#0F2547] font-bold text-sm cursor-pointer"
                        aria-label="Mes anterior"
                      >
                        ‹
                      </button>
                      <span className="text-sm font-extrabold text-[#0F2547]">
                        {NOMBRES_MESES[mesAgenda.getMonth()]} {mesAgenda.getFullYear()}
                      </span>
                      <button
                        type="button"
                        onClick={() => setMesAgenda(new Date(mesAgenda.getFullYear(), mesAgenda.getMonth() + 1, 1))}
                        className="px-2.5 py-1 rounded-lg hover:bg-gray-200/70 text-[#0F2547] font-bold text-sm cursor-pointer"
                        aria-label="Mes siguiente"
                      >
                        ›
                      </button>
                    </div>

                    <div className="grid grid-cols-7 gap-1 text-center mb-1">
                      {DIAS_SEMANA.map((d) => (
                        <span key={d} className="text-[10px] font-extrabold uppercase text-gray-400 py-1">{d}</span>
=======
                        aria-label="Mes anterior"
                        className="px-2.5 py-1 rounded-lg hover:bg-gray-200/70 text-[#0F2547] font-bold text-sm cursor-pointer"
                        onClick={() =>
                          setMesAgenda(new Date(mesAgenda.getFullYear(), mesAgenda.getMonth() - 1, 1))
                        }
                      >
                        ‹
                      </button>

                      <span className="text-sm font-extrabold text-[#0F2547]">
                        {NOMBRES_MESES_AGENDA[mesAgenda.getMonth()]} {mesAgenda.getFullYear()}
                      </span>

                      <button
                        type="button"
                        aria-label="Mes siguiente"
                        className="px-2.5 py-1 rounded-lg hover:bg-gray-200/70 text-[#0F2547] font-bold text-sm cursor-pointer"
                        onClick={() =>
                          setMesAgenda(new Date(mesAgenda.getFullYear(), mesAgenda.getMonth() + 1, 1))
                        }
                      >
                        ›
                      </button>
                    </div>

                    <div className="grid grid-cols-7 gap-1 text-center mb-1">
                      {DIAS_SEMANA_AGENDA.map(dia => (
                        <span key={dia} className="text-[10px] font-extrabold uppercase text-gray-400 py-1">
                          {dia}
                        </span>
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                      ))}
                    </div>

                    <div className="grid grid-cols-7 gap-1">
<<<<<<< HEAD
                      {diasCalendarioAgenda.map((celda, idx) => {
                        if (!celda) return <div key={`v-${idx}`} className="h-9" />;
                        const tieneCupos = (turnosPorFecha[celda.key]?.length || 0) > 0;
                        const seleccionado = celda.key === fechaActivaAgenda;
=======
                      {diasCalendarioAgenda.map((celda, indice) => {
                        if (!celda) return <div key={`v-${indice}`} className="h-9" />;

                        const tieneCupos = (turnosPorFecha[celda.key] || []).length > 0;
                        const seleccionado = celda.key === fechaActivaAgenda;

>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                        return (
                          <button
                            key={celda.key}
                            type="button"
                            disabled={celda.esPasado}
                            onClick={() => {
                              setFechaAgendaKey(celda.key);
<<<<<<< HEAD
                              setReserva((prev) => ({ ...prev, turno_id: "" }));
=======
                              setReserva(anterior => ({ ...anterior, turno_id: "" }));
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                            }}
                            className={`h-9 rounded-xl text-xs font-bold flex flex-col items-center justify-center transition-all ${
                              celda.esPasado
                                ? "text-gray-300 cursor-not-allowed"
                                : seleccionado
                                  ? "bg-[#0F2547] text-white shadow-xs cursor-pointer"
                                  : tieneCupos
                                    ? "bg-white text-[#0F2547] border border-[#00B4D8]/40 hover:border-[#0F2547] cursor-pointer"
                                    : "text-gray-400 hover:bg-white cursor-pointer"
                            }`}
                          >
                            <span>{celda.dia}</span>
                            {tieneCupos && (
<<<<<<< HEAD
                              <span className={`w-1.5 h-1.5 rounded-full mt-0.5 ${seleccionado ? "bg-[#00fc82]" : "bg-[#00B4D8]"}`} />
=======
                              <span className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                                seleccionado ? "bg-[#00fc82]" : "bg-[#00B4D8]"
                              }`} />
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="lg:col-span-7 bg-slate-50/80 rounded-2xl border border-gray-200 p-4 min-h-48 flex flex-col justify-between">
                    <div>
                      <p className="text-sm font-bold text-[#0F2547] mb-3">
                        Horarios disponibles para el {fechaActivaAgenda.split("-").reverse().join("-")}
                      </p>
<<<<<<< HEAD
=======

>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                      {!turnos.length ? (
                        <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3">
                          No hay horarios disponibles publicados en este momento.
                        </p>
<<<<<<< HEAD
                      ) : !(turnosPorFecha[fechaActivaAgenda] || []).length ? (
                        <p className="text-xs text-gray-500 bg-white border border-gray-200 rounded-xl p-4">
                          No hay horas disponibles en esta fecha. Selecciona en el calendario un día marcado con punto celeste.
                        </p>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          {(turnosPorFecha[fechaActivaAgenda] || []).map((t) => {
                            const elegido = String(reserva.turno_id) === String(t.id);
                            return (
                              <button
                                key={t.id}
                                type="button"
                                onClick={() => setReserva((prev) => ({ ...prev, turno_id: elegido ? "" : String(t.id) }))}
=======
                      ) : !turnosDelDia.length ? (
                        <p className="text-xs text-gray-500 bg-white border border-gray-200 rounded-xl p-4">
                          No hay horas disponibles en esta fecha. Selecciona en el calendario
                          un día marcado con punto celeste.
                        </p>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          {turnosDelDia.map(turno => {
                            const elegido = String(reserva.turno_id) === String(turno.id);
                            return (
                              <button
                                key={turno.id}
                                type="button"
                                onClick={() =>
                                  setReserva(anterior => ({
                                    ...anterior,
                                    turno_id: elegido ? "" : String(turno.id),
                                  }))
                                }
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                                className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                  elegido
                                    ? "bg-[#00fc82] text-[#0F2547] border-[#00fc82] shadow-xs"
                                    : "bg-white text-[#0F2547] border-gray-200 hover:border-[#0F2547]"
                                }`}
                              >
<<<<<<< HEAD
                                {t.hora} hrs
=======
                                {turno.hora} hrs
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
<<<<<<< HEAD
=======

>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                    <p className="text-xs text-gray-500 pt-3 border-t border-gray-200/70 mt-4">
                      {reserva.turno_id
                        ? "Horario seleccionado. Completa tus datos abajo para confirmar."
                        : "Selecciona un día en el calendario y luego elige un bloque de hora."}
                    </p>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-5">
<<<<<<< HEAD
                  <label className="block text-sm font-bold text-[#0F2547]">
                    Comuna
                    <select required className={selectCls(reserva.comuna)} value={reserva.comuna} onChange={(e) => setReserva((prev) => ({ ...prev, comuna: e.target.value }))}>
                      <option value="" disabled>Selecciona tu comuna</option>
                      {COMUNAS_COBERTURA.map((c) => (
                        <option key={c} value={c} className="text-[#0F2547] font-medium">{c}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-sm font-bold text-[#0F2547]">
                    Dirección
                    <input
                      required className={CAMPO} minLength={5} maxLength={250} placeholder="Ej: Av. Libertad 450"
                      value={reserva.direccion} onChange={(e) => setReserva((prev) => ({ ...prev, direccion: sanitizeText(e.target.value, 250) }))}
                    />
                  </label>
                  <label className="block text-sm font-bold text-[#0F2547]">
                    Teléfono de contacto
                    <input
                      required className={CAMPO} minLength={6} maxLength={16} placeholder="Ej: +56 9 1234 5678"
                      value={reserva.telefono} onChange={(e) => setReserva((prev) => ({ ...prev, telefono: sanitizePhone(e.target.value) }))}
                    />
                  </label>
                </div>

                <div className="pt-1">
                  <button type="submit" disabled={!reserva.turno_id || ocupado} className={BOTON}>
=======
                  <label className={etiqueta}>
                    Comuna
                    <select
                      required
                      className={campoSeleccion(reserva.comuna)}
                      value={reserva.comuna}
                      onChange={e => {
                        const comuna = e.target.value;
                        setReserva(anterior => ({ ...anterior, comuna }));
                      }}
                    >
                      <option value="" disabled>Selecciona tu comuna</option>
                      {COMUNAS_COBERTURA.map(comuna => (
                        <option key={comuna} value={comuna} className={claseOpcion}>
                          {comuna}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className={etiqueta}>
                    Dirección
                    <input
                      required
                      className={campo}
                      minLength={5}
                      maxLength={250}
                      placeholder="Ej: Av. Libertad 450"
                      value={reserva.direccion}
                      onChange={e => {
                        const direccion = e.target.value;
                        setReserva(anterior => ({ ...anterior, direccion }));
                      }}
                    />
                  </label>

                  <label className={etiqueta}>
                    Teléfono de contacto
                    <input
                      required
                      className={campo}
                      minLength={6}
                      maxLength={30}
                      placeholder="Ej: +56 9 1234 5678"
                      value={reserva.telefono}
                      onChange={e => {
                        const telefono = e.target.value;
                        setReserva(anterior => ({ ...anterior, telefono }));
                      }}
                    />
                  </label>
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={!reserva.turno_id || ocupado}
                    className={boton}
                  >
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                    Confirmar reserva
                  </button>
                </div>
              </fieldset>
            </form>
          )}

          {perfil && (
            <div className="space-y-3 pt-2">
              <h2 className="text-lg font-bold text-[#0F2547]">Mis visitas agendadas</h2>
<<<<<<< HEAD
=======

>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
              {citas.length === 0 ? (
                <p className="text-sm text-gray-500 bg-white rounded-2xl border border-gray-200 p-5">
                  Aún no tienes visitas técnicas reservadas.
                </p>
              ) : (
<<<<<<< HEAD
                citas.map((cita) => {
                  const esFutura = new Date(cita.inicio) > new Date();
                  return (
                    <article key={cita.id} className="rounded-2xl bg-white border border-gray-200 p-5 shadow-xs space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-[#0F2547]">Visita #{cita.id}</h3>
                        <span className="text-gray-300">·</span>
                        <span className={`text-xs font-semibold capitalize px-2.5 py-0.5 rounded-md border ${
                          cita.estado === "confirmada"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : "bg-red-50 text-red-800 border-red-200"
                        }`}>
                          {cita.estado}
                        </span>
                        <span className="text-gray-300">·</span>
                        <span className="text-sm font-semibold text-[#0F2547]">{formatearFechaHora(cita.inicio)}</span>
                      </div>
                      <p className="text-sm text-gray-600">
                        <strong className="font-semibold text-[#0F2547]">Dirección:</strong> {cita.direccion}, {cita.comuna} ·{" "}
                        <strong className="font-semibold text-[#0F2547]">Teléfono:</strong> {cita.telefono}
                      </p>
=======
                citas.map(cita => {
                  const esFutura = new Date(cita.inicio) > new Date();

                  return (
                    <article key={cita.id} className={`${tarjeta} space-y-3`}>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-[#0F2547]">Visita #{cita.id}</h3>
                        <span className="text-gray-300">·</span>
                        <Estado valor={cita.estado} />
                        <span className="text-gray-300">·</span>
                        <span className="text-sm font-semibold text-[#0F2547]">
                          {fecha(cita.inicio)}
                        </span>
                      </div>

                      <p className="text-sm text-gray-600">
                        <strong>Dirección:</strong> {cita.direccion}, {cita.comuna}
                        {" · "}<strong>Teléfono:</strong> {cita.telefono}
                      </p>

>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                      {cita.estado === "confirmada" && esFutura && (
                        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-gray-100">
                          <div className="w-full sm:w-64">
                            <select
                              required
<<<<<<< HEAD
                              className={selectCls(destinos[cita.id] || "")}
                              value={destinos[cita.id] || ""}
                              onChange={(e) => setDestinos((prev) => ({ ...prev, [cita.id]: e.target.value }))}
                            >
                              <option value="" disabled>Selecciona un horario disponible</option>
                              {turnos.map((t) => (
                                <option key={t.id} value={t.id} className="text-[#0F2547] font-medium">
                                  {formatearFechaHora(t.inicio)}
=======
                              className={campoSeleccion(destinos[cita.id] || "")}
                              value={destinos[cita.id] || ""}
                              onChange={e => {
                                const valor = e.target.value;
                                setDestinos(anterior => ({ ...anterior, [cita.id]: valor }));
                              }}
                            >
                              <option value="" disabled>Selecciona un horario disponible</option>
                              {turnos.map(turno => (
                                <option key={turno.id} value={turno.id} className={claseOpcion}>
                                  {fecha(turno.inicio)}
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                                </option>
                              ))}
                            </select>
                          </div>
<<<<<<< HEAD
                          <button
                            type="button"
                            disabled={ocupado || !destinos[cita.id]}
                            className={BOTON}
                            onClick={() => ejecutar(() => api.put(`/agenda/${cita.id}/reprogramar`, { turno_id: Number(destinos[cita.id]) }), "Cita reprogramada.")}
                          >
                            Reprogramar
                          </button>
=======

                          <button
                            type="button"
                            disabled={ocupado || !destinos[cita.id]}
                            className={boton}
                            onClick={() =>
                              ejecutar(
                                () => api.put(`/agenda/${cita.id}/reprogramar`, {
                                  turno_id: Number(destinos[cita.id]),
                                }),
                                "Cita reprogramada."
                              )
                            }
                          >
                            Reprogramar
                          </button>

>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                          <button
                            type="button"
                            disabled={ocupado}
                            className="rounded-xl px-4 py-2.5 bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 font-bold text-sm transition-colors cursor-pointer disabled:opacity-40"
<<<<<<< HEAD
                            onClick={() => ejecutar(() => api.put(`/agenda/${cita.id}/cancelar`), "Cita cancelada.")}
=======
                            onClick={() =>
                              ejecutar(
                                () => api.put(`/agenda/${cita.id}/cancelar`),
                                "Cita cancelada."
                              )
                            }
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                          >
                            Cancelar
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })
              )}
            </div>
          )}
        </div>
<<<<<<< HEAD
=======
      )}

      {vista === "admin" && perfil?.rol_id === 1 && (
        <>
          <h1 className="text-3xl font-bold">Administración</h1>

          <button
            type="button"
            className={boton}
            disabled={ocupado}
            onClick={() => ejecutar(cargar, "Datos actualizados.", false)}
          >
            Actualizar
          </button>

          {stats && (
            <>
              <div className="grid md:grid-cols-3 gap-3">
                {[
                  ["Ventas entregadas", pesos(stats.total_ingresos)],
                  ["Costos registrados", pesos(stats.costos_registrados)],
                  ["Margen bruto", pesos(stats.margen_bruto)],
                  ["Pedidos", stats.total_pedidos],
                  ["Cotizaciones", stats.total_cotizaciones],
                  ["Conversión", `${stats.tasa_conversion}%`],
                ].map(([nombre, valor]) => (
                  <article key={nombre} className="border rounded p-4">
                    <p>{nombre}</p>
                    <strong>{valor}</strong>
                  </article>
                ))}
              </div>
              <p>{stats.criterio}</p>
              <p>Pedidos sin costo completo: {stats.pedidos_sin_costo}.</p>
            </>
          )}

          <form className="border p-4 space-y-3" onSubmit={guardarCosto}>
            <h2>Registrar costos antes de crear pedidos</h2>

            <select
              required
              className={campo}
              value={costo.producto_id}
              onChange={e => {
                const producto_id = e.target.value;
                setCosto(anterior => ({ ...anterior, producto_id }));
              }}
            >
              <option value="">Producto</option>
              {productos.map(producto => (
                <option key={producto.id} value={producto.id}>
                  {producto.nombre}
                </option>
              ))}
            </select>

            <input
              aria-label="Costo unitario CLP"
              required
              type="number"
              min="0"
              max="2000000000"
              step="1"
              className={campo}
              value={costo.costo_unitario}
              onChange={e => {
                const costo_unitario = e.target.value;
                setCosto(anterior => ({ ...anterior, costo_unitario }));
              }}
            />

            <button type="submit" disabled={ocupado} className={boton}>
              Guardar costo CLP
            </button>
            <p>Los cambios no alteran los costos de pedidos anteriores.</p>
          </form>

          <h2 className="text-xl font-bold">Cotizaciones</h2>

          {cotizaciones.map(cotizacion => (
            <article key={cotizacion.id} className="border rounded p-3 space-y-2">
              <p>
                #{cotizacion.id} · Cliente {cotizacion.usuario_id}
                {" · "}{cotizacion.resultado?.nombre || "Registro anterior"}
              </p>
              <p><strong>Comuna:</strong> {cotizacion.comuna || "No registrada"}</p>

              <select
                disabled={ocupado}
                className={campo}
                value={cotizacion.estado}
                onChange={e => {
                  const nuevoEstado = e.target.value;
                  ejecutar(
                    () => api.put(`/cotizaciones/${cotizacion.id}`, null, {
                      params: { nuevo_estado: nuevoEstado },
                    }),
                    "Estado actualizado."
                  );
                }}
              >
                {["pendiente", "contactado", "aprobada", "rechazada"].map(estado => (
                  <option key={estado} value={estado}>{estado}</option>
                ))}
              </select>
            </article>
          ))}
        </>
      )}

      {(vista === "pedidos" || (vista === "admin" && perfil?.rol_id === 1)) && (
        <div className="space-y-5">
          <div>
            <h2 className={titulo}>Mis pedidos</h2>
            <p className="mt-1 text-sm text-gray-600">
              Revisa el estado de tus órdenes de compra y el detalle de los equipos solicitados.
            </p>
          </div>

          <div className="space-y-3">
            {pedidos.map(pedido => (
              <article key={pedido.id} className={`${tarjeta} space-y-3`}>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-[#0F2547]">
                      Pedido #{pedido.id}
                    </h3>
                    <span className="text-gray-300">·</span>
                    <Estado valor={pedido.estado} />
                    {pedido.fecha && (
                      <>
                        <span className="text-gray-300">·</span>
                        <span className="text-xs text-gray-500">{fecha(pedido.fecha)}</span>
                      </>
                    )}
                  </div>

                  <span className="text-lg font-extrabold text-[#0F2547]">
                    {pesos(pedido.monto_total)}
                  </span>
                </div>

                {pedido.entrega && (
                  <p className="text-sm text-gray-600">
                    <strong>Despacho:</strong> {pedido.entrega.direccion}, {pedido.entrega.comuna}
                    {" · "}<strong>Teléfono:</strong> {pedido.entrega.telefono}
                  </p>
                )}

                <ul className="space-y-1 text-sm text-gray-700 bg-slate-50/80 rounded-xl p-3 border border-gray-100">
                  {pedido.items.map((item, indice) => (
                    <li
                      key={`${pedido.id}-${item.producto_id ?? "item"}-${indice}`}
                      className="flex justify-between gap-2"
                    >
                      <span>
                        <strong className="text-[#0F2547]">{item.cantidad} ×</strong>{" "}
                        {item.nombre}
                      </span>
                      <span className="font-semibold text-[#0F2547]">
                        {pesos(item.precio_unitario)}
                      </span>
                    </li>
                  ))}
                </ul>

                {vista === "pedidos" && pedido.estado === "pendiente" && (
                  <div className="pt-1">
                    <BotonPago
                      monto={pedido.monto_total}
                      ordenCompra={`pedido_${pedido.id}`}
                    />
                  </div>
                )}

                {vista === "admin" && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {(siguientes[pedido.estado] || []).map(estado => (
                      <button
                        type="button"
                        key={estado}
                        disabled={ocupado}
                        className={boton}
                        onClick={() =>
                          ejecutar(
                            () => api.put(`/pedidos/${pedido.id}`, null, {
                              params: { nuevo_estado: estado },
                            }),
                            "Pedido actualizado."
                          )
                        }
                      >
                        {estado}
                      </button>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
      )}
    </main>
  );
}
