// Utilidades de formato, fechas, calendario y estados compartidas

export const COMUNAS_COBERTURA = [
  "Valparaíso",
  "Viña del Mar",
  "Concón",
  "Quilpué",
  "Villa Alemana",
];

export const DIAS_SEMANA = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export const NOMBRES_MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

export const TRANSICIONES_PEDIDO = {
  pendiente: ["confirmado", "cancelado"],
  confirmado: ["enviado", "cancelado"],
  enviado: ["entregado"],
  entregado: [],
  cancelado: [],
};

export const BADGE_PEDIDO = {
  entregado: "bg-emerald-50 text-emerald-800 border-emerald-200",
  enviado: "bg-indigo-50 text-indigo-800 border-indigo-200",
  confirmado: "bg-sky-50 text-sky-800 border-sky-200",
  cancelado: "bg-red-50 text-red-800 border-red-200",
  pendiente: "bg-amber-50 text-amber-800 border-amber-200",
};

export const BADGE_COTIZACION = {
  aprobada: "bg-emerald-50 text-emerald-800 border-emerald-200",
  aceptada: "bg-emerald-50 text-emerald-800 border-emerald-200",
  rechazada: "bg-red-50 text-red-800 border-red-200",
  contactado: "bg-blue-50 text-blue-800 border-blue-200",
  pendiente: "bg-amber-50 text-amber-800 border-amber-200",
};

export const formatearMoneda = (valor) => {
  if (valor === undefined || valor === null) return "$0";
  const numerico = typeof valor === "string"
    ? parseInt(valor.replace(/\D/g, ""), 10)
    : parseInt(valor, 10);
  if (isNaN(numerico)) return valor;
  return `$${numerico.toLocaleString("es-CL")}`;
};

export const calcularDescuento = (precioBase, porcentajeDescuento) => {
  const numerico = typeof precioBase === "string"
    ? parseInt(precioBase.replace(/\D/g, ""), 10)
    : parseInt(precioBase, 10);
  return isNaN(numerico) ? 0 : numerico * (1 - porcentajeDescuento / 100);
};

export const normalizarFechaIso = (valor) => {
  if (!valor) return null;
  const texto = String(valor);
  const tieneZona = /Z|[+-]\d{2}:?\d{2}$/.test(texto);
  return new Date(texto.includes("T") && !tieneZona ? `${texto}Z` : texto);
};

export const obtenerFechaKey = (valor) => {
  const d = valor instanceof Date ? valor : normalizarFechaIso(valor);
  if (!d) return "";
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
};

export const formatearFechaHora = (valor) => {
  const d = normalizarFechaIso(valor);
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

export const obtenerHoraTexto = (valor) => {
  const d = normalizarFechaIso(valor);
  if (!d) return "";
  return d.toLocaleTimeString("es-CL", {
    timeZone: "America/Santiago",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
};

export const obtenerHoraLocal = (valor) => {
  const d = normalizarFechaIso(valor);
  if (!d) return "";
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

export const generarDiasCalendario = (mesFecha, referenciaHoy) => {
  const hoy = referenciaHoy ? new Date(referenciaHoy) : new Date();
  hoy.setHours(0, 0, 0, 0);
  const year = mesFecha.getFullYear();
  const month = mesFecha.getMonth();
  const primerDia = (new Date(year, month, 1).getDay() + 6) % 7;
  const totalDias = new Date(year, month + 1, 0).getDate();

  const celdas = Array(primerDia).fill(null);
  for (let dia = 1; dia <= totalDias; dia++) {
    const fecha = new Date(year, month, dia);
    celdas.push({ dia, fecha, key: obtenerFechaKey(fecha), esPasado: fecha < hoy });
  }
  return celdas;
};
