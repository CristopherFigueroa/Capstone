"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  FiShoppingBag, 
  FiTruck, 
  FiFileText, 
  FiCreditCard, 
  FiShield, 
  FiArrowLeft,
  FiLock,
  FiTrash2,
  FiX
} from "react-icons/fi";
import { useCart } from "@/src/context/CartContext";
import { orderService, userService } from "@/src/services/api";
import { formatearMoneda } from "@/src/utils/formatters";
import { sanitizeName, sanitizePhone, sanitizeSearch } from "@/src/utils/validations";
import { mensajeError } from "@/src/utils/solicitudes";

export default function CheckoutPage() {
  const router = useRouter();
  const { carrito, vaciarCarrito } = useCart();

  const [procesando, setProcesando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState("");

  // Estados para manejar Transbank
  const [txData, setTxData] = useState(null);
  const formRef = useRef(null);

  // Datos del cliente / entrega
  const [datosEntrega, setDatosEntrega] = useState({
    nombre: "",
    email: "",
    telefono: "",
    direccion: "",
    comuna: "Santiago",
    region: "Metropolitana de Santiago",
    notas: ""
  });

  // Facturación
  const [tipoDocumento, setTipoDocumento] = useState("boleta"); // 'boleta' | 'factura'
  const [datosFactura, setDatosFactura] = useState({
    rutEmpresa: "",
    razonSocial: "",
    giro: "",
    direccionTributaria: ""
  });

  // Método de pago y aceptación legal
  const [metodoPago, setMetodoPago] = useState("webpay"); // 'webpay' | 'transferencia'
  const [aceptaTerminos, setAceptaTerminos] = useState(false);
  const [modalTerminosAbierto, setModalTerminosAbierto] = useState(false);

  // Pre-cargar datos del usuario si está autenticado
  useEffect(() => {
    let activo = true;
    async function precargarUsuario() {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      if (!token) return;

      try {
        const perfil = await userService.getProfile();
        if (activo && perfil) {
          setDatosEntrega((prev) => ({
            ...prev,
            nombre: perfil.nombre || "",
            email: perfil.email || "",
            telefono: perfil.telefono || "",
          }));
        }
      } catch (e) {
        console.warn("Usuario no autenticado para checkout:", e);
      }
    }
    precargarUsuario();
    return () => { activo = false; };
  }, []);

  const totalPagar = carrito.reduce((acc, curr) => acc + (curr.precio * curr.cantidad), 0);
  const costoDespacho = totalPagar > 200000 ? 0 : 9900;
  const montoFinal = totalPagar + costoDespacho;

  const handleSubmitPedido = async (e) => {
    e.preventDefault();
    setErrorEnvio("");

    // Validación de sesión
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      setErrorEnvio("Por favor, inicia sesión en tu cuenta para poder finalizar la compra.");
      return;
    }

    if (!datosEntrega.nombre || !datosEntrega.email || !datosEntrega.direccion || !datosEntrega.telefono) {
      setErrorEnvio("Por favor completa todos los campos requeridos de contacto y entrega.");
      return;
    }

    if (tipoDocumento === "factura" && (!datosFactura.rutEmpresa || !datosFactura.razonSocial)) {
      setErrorEnvio("Por favor ingresa el RUT de empresa y la Razón Social para la emisión de factura.");
      return;
    }

    if (!aceptaTerminos) {
      setErrorEnvio("Debes leer y aceptar los Términos y Condiciones antes de confirmar el pago.");
      return;
    }

    setProcesando(true);

    try {
      const itemsPedido = carrito.map(item => ({
        producto_id: Number(item.id),
        cantidad: Number(item.cantidad)
      }));

      // Generamos un UUID válido (ej. 123e4567-e89b-12d3-a456-426614174000)
      const claveOrden = crypto.randomUUID();
      
      const resPedido = await orderService.create({
        clave: claveOrden,
        items: itemsPedido,
        entrega: {
          nombre: datosEntrega.nombre, // Solucionado el error de campo requerido
          direccion: datosEntrega.direccion,
          comuna: datosEntrega.comuna,
          telefono: datosEntrega.telefono
        }
      });

      // Transbank tiene un límite de 26 caracteres para buy_order, 
      // así que usamos el ID de la base de datos o un trozo del UUID
      const idParaTransbank = resPedido.id ? `ORD-${resPedido.id}` : claveOrden.substring(0, 26);

      if (metodoPago === "webpay") {
        const resWebpay = await fetch(`http://localhost:8000/pagos/crear?monto=${montoFinal}&orden_compra=${idParaTransbank}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        });
        
        const dataWebpay = await resWebpay.json();

        if (dataWebpay.token && dataWebpay.url) {
          setTxData(dataWebpay); 
          
          setTimeout(() => {
            if (formRef.current) formRef.current.submit();
          }, 100);
          return;
        } else {
          throw new Error("No se recibió respuesta válida de Transbank.");
        }
      }

      vaciarCarrito();
      router.push(`/pago/exito?orden=${idParaTransbank}`);

    } catch (err) {
      console.error("Error al procesar pedido en checkout:", err);
      const detalle =
        err?.response || err?.request
          ? mensajeError(err)
          : err?.message;
      setErrorEnvio(
        detalle ||
          "Hubo un problema al procesar el pedido o contactar al banco. Por favor, intenta de nuevo."
      );
      setProcesando(false);
    }
  };

  if (carrito.length === 0) {
    return (
      <div className="min-h-[75vh] bg-gray-50 flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-gray-100 shadow-xl text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-gray-50 text-gray-400 flex items-center justify-center">
            <FiShoppingBag className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-black text-[#0F2547]">Tu Carrito está Vacío</h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Agrega inversores, paneles o kits solares para proceder con el pago y despacho.
          </p>
          <div className="pt-2">
            <Link
              href="/catalogo"
              className="btn bg-[#0F2547] hover:bg-[#1a3865] text-white rounded-xl border-none shadow-sm text-xs px-6"
            >
              Explorar Catálogo de Productos
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Cabecera */}
        <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div>
            <Link href="/catalogo" className="text-xs font-bold text-gray-500 hover:text-[#0F2547] flex items-center gap-1 mb-1">
              <FiArrowLeft className="w-3.5 h-3.5" />
              <span>Seguir Comprando</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0F2547] tracking-tight">
              Finalizar Pedido y Despacho
            </h1>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100">
            <FiShield className="w-4 h-4 text-emerald-600" />
            <span>Compra Segura y Certificada SEC</span>
          </div>
        </div>

        {errorEnvio && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-800 p-4 rounded-2xl text-xs font-semibold">
            {errorEnvio}
          </div>
        )}

        <form onSubmit={handleSubmitPedido} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* COLUMNA IZQUIERDA: FORMULARIOS */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* 1. Datos de Contacto y Entrega */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-gray-100">
                <div className="p-2 rounded-xl bg-blue-50 text-blue-700">
                  <FiTruck className="w-5 h-5" />
                </div>
                <h2 className="text-base font-black text-[#0F2547]">
                  1. Datos de Contacto y Entrega
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-700 block mb-1">
                    Nombre Completo
                  </label>
                  <input
                    type="text"
                    required
                    value={datosEntrega.nombre}
                    onChange={(e) => setDatosEntrega({ ...datosEntrega, nombre: sanitizeName(e.target.value) })}
                    placeholder="Ej: Roberto Fernández"
                    className="input input-sm sm:input-md w-full bg-gray-50 border-gray-200 text-xs sm:text-sm rounded-xl focus:border-[#0F2547]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-700 block mb-1">
                    Correo Electrónico
                  </label>
                  <input
                    type="email"
                    required
                    value={datosEntrega.email}
                    onChange={(e) => setDatosEntrega({ ...datosEntrega, email: e.target.value })}
                    placeholder="contacto@ejemplo.cl"
                    className="input input-sm sm:input-md w-full bg-gray-50 border-gray-200 text-xs sm:text-sm rounded-xl focus:border-[#0F2547]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-700 block mb-1">
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    required
                    value={datosEntrega.telefono}
                    onChange={(e) => setDatosEntrega({ ...datosEntrega, telefono: sanitizePhone(e.target.value) })}
                    placeholder="+56 9 1234 5678"
                    className="input input-sm sm:input-md w-full bg-gray-50 border-gray-200 text-xs sm:text-sm rounded-xl focus:border-[#0F2547]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-700 block mb-1">
                    Dirección de Despacho (Calle, Número, Depto)
                  </label>
                  <input
                    type="text"
                    required
                    value={datosEntrega.direccion}
                    onChange={(e) => setDatosEntrega({ ...datosEntrega, direccion: sanitizeSearch(e.target.value) })}
                    placeholder="Ej: Av. Providencia 1234, Oficina 501"
                    className="input input-sm sm:input-md w-full bg-gray-50 border-gray-200 text-xs sm:text-sm rounded-xl focus:border-[#0F2547]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-700 block mb-1">
                    Comuna
                  </label>
                  <input
                    type="text"
                    required
                    value={datosEntrega.comuna}
                    onChange={(e) => setDatosEntrega({ ...datosEntrega, comuna: sanitizeSearch(e.target.value) })}
                    placeholder="Ej: Santiago, Las Condes, Rancagua"
                    className="input input-sm sm:input-md w-full bg-gray-50 border-gray-200 text-xs sm:text-sm rounded-xl focus:border-[#0F2547]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-700 block mb-1">
                    Región
                  </label>
                  <select
                    value={datosEntrega.region}
                    onChange={(e) => setDatosEntrega({ ...datosEntrega, region: e.target.value })}
                    className="select select-sm sm:select-md w-full bg-gray-50 border-gray-200 text-xs sm:text-sm rounded-xl font-medium"
                  >
                    <option value="Metropolitana de Santiago">Metropolitana de Santiago</option>
                    <option value="Valparaíso">Valparaíso</option>
                    <option value="O'Higgins">O&apos;Higgins</option>
                    <option value="Maule">Maule</option>
                    <option value="Coquimbo">Coquimbo</option>
                    <option value="Biobío">Biobío</option>
                    <option value="Otra Región">Otra Región (A coordinar)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 2. Tipo de Comprobante Tributario */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-gray-100">
                <div className="p-2 rounded-xl bg-purple-50 text-purple-700">
                  <FiFileText className="w-5 h-5" />
                </div>
                <h2 className="text-base font-black text-[#0F2547]">
                  2. Comprobante Tributario
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setTipoDocumento("boleta")}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    tipoDocumento === "boleta"
                      ? "border-[#0F2547] bg-[#0F2547]/5 text-[#0F2547] font-bold"
                      : "border-gray-200 hover:border-gray-300 text-gray-600"
                  }`}
                >
                  <div className="text-xs font-extrabold">Boleta Electrónica</div>
                  <div className="text-[11px] text-gray-400 mt-0.5">Para personas naturales</div>
                </button>

                <button
                  type="button"
                  onClick={() => setTipoDocumento("factura")}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    tipoDocumento === "factura"
                      ? "border-[#0F2547] bg-[#0F2547]/5 text-[#0F2547] font-bold"
                      : "border-gray-200 hover:border-gray-300 text-gray-600"
                  }`}
                >
                  <div className="text-xs font-extrabold">Factura Electrónica</div>
                  <div className="text-[11px] text-gray-400 mt-0.5">Para empresas con RUT comercial</div>
                </button>
              </div>

              {tipoDocumento === "factura" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-gray-700 block mb-1">
                      RUT Empresa
                    </label>
                    <input
                      type="text"
                      value={datosFactura.rutEmpresa}
                      onChange={(e) => setDatosFactura({ ...datosFactura, rutEmpresa: e.target.value })}
                      placeholder="76.123.456-7"
                      className="input input-sm w-full bg-gray-50 border-gray-200 text-xs rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-gray-700 block mb-1">
                      Razón Social
                    </label>
                    <input
                      type="text"
                      value={datosFactura.razonSocial}
                      onChange={(e) => setDatosFactura({ ...datosFactura, razonSocial: e.target.value })}
                      placeholder="Empresa Solar SpA"
                      className="input input-sm w-full bg-gray-50 border-gray-200 text-xs rounded-xl"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 3. Selección de Método de Pago */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-gray-100">
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
                  <FiCreditCard className="w-5 h-5" />
                </div>
                <h2 className="text-base font-black text-[#0F2547]">
                  3. Método de Pago
                </h2>
              </div>

              <div className="space-y-3">
                <label
                  onClick={() => setMetodoPago("webpay")}
                  className={`block p-4 rounded-2xl border cursor-pointer transition-all ${
                    metodoPago === "webpay"
                      ? "border-[#00fc82] bg-emerald-50/30 ring-1 ring-[#00fc82]"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start sm:items-center gap-3">
                      <input
                        type="radio"
                        name="metodoPago"
                        checked={metodoPago === "webpay"}
                        onChange={() => setMetodoPago("webpay")}
                        className="radio radio-sm radio-success mt-0.5 sm:mt-0"
                      />
                      <div>
                        <span className="text-xs font-extrabold text-[#0F2547] block">
                          Webpay Plus / Tarjetas de Débito y Crédito
                        </span>
                        <span className="text-[11px] text-gray-500">
                          Pago inmediato con tarjetas chilenas e internacionales
                        </span>
                      </div>
                    </div>

                    {/* Badge Webpay Transbank */}
                    <span className="inline-flex items-center gap-1 self-start sm:self-center px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-extrabold tracking-tight shrink-0">
                      <span className="text-[#5B2B82]">web</span>
                      <span className="text-[#E3007E] -ml-1">pay</span>
                      <span className="text-[9px] font-semibold text-slate-400 border-l border-slate-200 pl-1.5 ml-0.5">Transbank</span>
                    </span>
                  </div>

                  {/* Íconos de tarjetas aceptadas */}
                  <div className="flex flex-wrap items-center gap-1.5 mt-3 pt-3 border-t border-slate-100 pl-7">
                    {/* VISA */}
                    <span className="inline-flex items-center justify-center h-6 px-2 rounded bg-white border border-slate-200" title="Visa">
                      <svg viewBox="0 0 48 16" className="h-3 w-auto" aria-label="Visa">
                        <text x="0" y="13" fill="#1A1F71" fontFamily="Arial, sans-serif" fontWeight="900" fontStyle="italic" fontSize="14">VISA</text>
                      </svg>
                    </span>
                    {/* Mastercard */}
                    <span className="inline-flex items-center justify-center h-6 px-2 rounded bg-white border border-slate-200" title="Mastercard">
                      <svg viewBox="0 0 36 22" className="h-4 w-auto" aria-label="Mastercard">
                        <circle cx="13" cy="11" r="8" fill="#EB001B" />
                        <circle cx="23" cy="11" r="8" fill="#F79E1B" fillOpacity="0.9" />
                      </svg>
                    </span>
                    {/* Redcompra */}
                    <span className="inline-flex items-center justify-center h-6 px-2 rounded bg-white border border-slate-200 text-[10px] font-extrabold tracking-tight" title="Redcompra">
                      <span className="text-[#E30613]">Red</span>
                      <span className="text-[#0F2547]">compra</span>
                    </span>
                    {/* American Express */}
                    <span className="inline-flex items-center justify-center h-6 px-2 rounded bg-[#006FCF] text-white text-[9px] font-black tracking-wider" title="American Express">
                      AMEX
                    </span>
                    {/* Débito / Prepago */}
                    <span className="inline-flex items-center justify-center h-6 px-2 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                      Débito · Prepago
                    </span>
                  </div>
                </label>

                <label
                  onClick={() => setMetodoPago("transferencia")}
                  className={`block p-4 rounded-2xl border cursor-pointer transition-all ${
                    metodoPago === "transferencia"
                      ? "border-[#00fc82] bg-emerald-50/30 ring-1 ring-[#00fc82]"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start sm:items-center gap-3">
                      <input
                        type="radio"
                        name="metodoPago"
                        checked={metodoPago === "transferencia"}
                        onChange={() => setMetodoPago("transferencia")}
                        className="radio radio-sm radio-success mt-0.5 sm:mt-0"
                      />
                      <div>
                        <span className="text-xs font-extrabold text-[#0F2547] block">
                          Transferencia Bancaria Directa
                        </span>
                        <span className="text-[11px] text-gray-500">
                          Cuenta Corriente BCI de Anglo Electric SpA
                        </span>
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-1.5 self-start sm:self-center shrink-0">
                      <span className="inline-flex items-center gap-1.5 h-6 px-2.5 rounded-lg bg-white border border-slate-200 text-[10px] font-bold text-[#0F2547]">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5 text-[#00703C]" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M4 10V8l8-4 8 4v2M6 10v8M10 10v8M14 10v8M18 10v8M3 18h18" />
                        </svg>
                        <span>BCI · Transferencia</span>
                      </span>
                    </div>
                  </div>
                </label>
              </div>
            </div>

          </div>

          {/* COLUMNA DERECHA: RESUMEN DE COMPRA Y BOTÓN FINAL */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-8">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm space-y-5">
              
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <h2 className="text-base font-black text-[#0F2547]">
                  Resumen de la Orden ({carrito.length} ítems)
                </h2>
                {carrito.length > 0 && (
                  <button
                    type="button"
                    onClick={vaciarCarrito}
                    className="text-xs font-semibold text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1 cursor-pointer"
                    title="Limpiar todos los productos del carrito"
                  >
                    <FiTrash2 className="text-xs" />
                    <span>Limpiar carrito</span>
                  </button>
                )}
              </div>

              {/* Lista de productos */}
              <div className="divide-y divide-gray-100 max-h-72 overflow-y-auto pr-1 space-y-3">
                {carrito.map((item) => {
                  const imagenSrc = item.imagen_url || item.imagen || "/panel-solar.png";
                  return (
                    <div key={item.id} className="pt-3 flex justify-between items-center gap-3 text-xs">
                      <div className="w-12 h-12 rounded-xl bg-slate-50 border border-gray-100 relative shrink-0 overflow-hidden">
                        <Image
                          src={imagenSrc}
                          alt={item.nombre}
                          fill
                          sizes="48px"
                          className="object-contain p-1.5"
                        />
                      </div>
                      <div className="flex-1 min-w-0 pr-2">
                        <span className="font-bold text-gray-800 block line-clamp-1">
                          {item.nombre}
                        </span>
                        <span className="text-[11px] text-gray-400">
                          {item.cantidad} un. x {formatearMoneda(item.precio)}
                        </span>
                      </div>
                      <span className="font-extrabold text-[#0F2547] whitespace-nowrap">
                        {formatearMoneda(item.precio * item.cantidad)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Subtotales */}
              <div className="pt-4 border-t border-gray-100 space-y-2 text-xs">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal Equipamiento</span>
                  <span className="font-bold text-gray-800">{formatearMoneda(totalPagar)}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Costo de Despacho</span>
                  <span className="font-bold text-emerald-700">
                    {costoDespacho === 0 ? "Gratis por monto" : formatearMoneda(costoDespacho)}
                  </span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>IVA (19% incluido)</span>
                  <span className="font-bold text-gray-600">{formatearMoneda(montoFinal * 0.19)}</span>
                </div>
                <div className="pt-3 border-t border-gray-200 flex justify-between items-baseline">
                  <span className="text-sm font-black text-[#0F2547]">Total a Pagar</span>
                  <span className="text-xl sm:text-2xl font-black text-[#0F2547]">
                    {formatearMoneda(montoFinal)}
                  </span>
                </div>
              </div>

              {/* Aceptación obligatoria de Términos y Condiciones */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <label className="flex items-start gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={aceptaTerminos}
                    onChange={(e) => {
                      setAceptaTerminos(e.target.checked);
                      if (e.target.checked && errorEnvio.includes("Términos")) setErrorEnvio("");
                    }}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0F2547] focus:ring-[#0F2547] shrink-0 cursor-pointer accent-[#0F2547]"
                  />
                  <span className="text-xs text-slate-600 leading-relaxed">
                    He leído y acepto los{" "}
                    <button
                      type="button"
                      onClick={() => setModalTerminosAbierto(true)}
                      className="font-bold text-[#0F2547] underline underline-offset-2 hover:text-[#00B4D8] cursor-pointer"
                    >
                      Términos y Condiciones
                    </button>{" "}
                    de compra, despacho, garantía legal y privacidad de Anglo Electric SpA.
                  </span>
                </label>
              </div>

              {/* Botón de confirmación */}
              <button
                type="submit"
                disabled={procesando || !aceptaTerminos}
                className="btn w-full bg-[#00fc82] hover:bg-[#00e574] disabled:bg-slate-200 disabled:text-slate-400 text-[#0F2547] font-black rounded-xl border-none shadow-lg disabled:shadow-none text-sm sm:text-base h-13 tracking-wide gap-2 justify-center transition-colors"
              >
                {procesando ? (
                  <span>Conectando de forma segura...</span>
                ) : (
                  <>
                    <FiLock className="w-4 h-4" />
                    <span>Confirmar y Pagar Orden</span>
                  </>
                )}
              </button>

              {/* FORMULARIO OCULTO PARA ENVIAR DATOS A TRANSBANK */}
              {txData && (
                <form ref={formRef} action={txData.url} method="POST" className="hidden">
                  <input type="hidden" name="token_ws" value={txData.token} />
                </form>
              )}

            </div>
          </div>

        </form>

      </div>

      {/* Modal profesional de Términos y Condiciones */}
      {modalTerminosAbierto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={() => setModalTerminosAbierto(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-terminos"
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[85dvh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-200 bg-[#0A1A33] text-white">
              <div>
                <h2 id="titulo-terminos" className="text-base sm:text-lg font-bold">
                  Términos y Condiciones de Compra
                </h2>
                <p className="text-xs text-slate-300">Anglo Electric SpA · Vigencia 2026</p>
              </div>
              <button
                type="button"
                onClick={() => setModalTerminosAbierto(false)}
                aria-label="Cerrar términos y condiciones"
                className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
              <section className="space-y-1">
                <h3 className="font-bold text-[#0F2547]">1. Condiciones generales y precios</h3>
                <p>
                  Todos los precios publicados en la plataforma están expresados en pesos chilenos (CLP) e incluyen IVA.
                  La disponibilidad de stock y el precio vigente se confirman al momento de registrar la orden de compra.
                </p>
              </section>

              <section className="space-y-1">
                <h3 className="font-bold text-[#0F2547]">2. Medios de pago y facturación</h3>
                <p>
                  Los pagos con tarjeta de débito o crédito se procesan de forma encriptada a través de Webpay Plus
                  (Transbank). La emisión de boleta o factura electrónica se realiza según los datos tributarios
                  ingresados por el cliente antes de confirmar la compra.
                </p>
              </section>

              <section className="space-y-1">
                <h3 className="font-bold text-[#0F2547]">3. Despacho y recepción</h3>
                <p>
                  El despacho se coordina en la dirección indicada en el formulario de entrega. Es responsabilidad del
                  cliente verificar que los datos de contacto sean correctos y revisar el estado exterior de los equipos
                  al momento de la recepción.
                </p>
              </section>

              <section className="space-y-1">
                <h3 className="font-bold text-[#0F2547]">4. Garantía legal y respaldo técnico</h3>
                <p>
                  Todos los equipos cuentan con garantía legal conforme a la Ley N° 19.496 sobre Protección de los
                  Derechos de los Consumidores, además de las garantías propias del fabricante, sujetas a una correcta
                  manipulación e instalación según normativa eléctrica vigente (SEC).
                </p>
              </section>

              <section className="space-y-1">
                <h3 className="font-bold text-[#0F2547]">5. Cotizador y visitas técnicas</h3>
                <p>
                  Las estimaciones del cotizador solar tienen carácter referencial. La factibilidad definitiva de una
                  instalación fotovoltaica y su conexión a red se confirman mediante evaluación técnica en terreno.
                </p>
              </section>

              <section className="space-y-1">
                <h3 className="font-bold text-[#0F2547]">6. Privacidad y protección de datos</h3>
                <p>
                  Los datos personales recopilados se utilizan exclusivamente para gestionar la compra, facturación,
                  despacho y soporte postventa, en cumplimiento de la Ley N° 19.628 sobre Protección de la Vida Privada.
                </p>
              </section>
            </div>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 px-5 sm:px-6 py-4 border-t border-slate-200 bg-slate-50">
              <button
                type="button"
                onClick={() => setModalTerminosAbierto(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={() => {
                  setAceptaTerminos(true);
                  setModalTerminosAbierto(false);
                  if (errorEnvio.includes("Términos")) setErrorEnvio("");
                }}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#0F2547] text-white hover:bg-[#1a3865] transition-colors cursor-pointer"
              >
                Aceptar términos y continuar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}