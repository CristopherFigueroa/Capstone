import re
import unicodedata
from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel, Field, field_validator

<<<<<<< HEAD
router = APIRouter(prefix="/ia", tags=["Asistente solar"])
=======

router = APIRouter(prefix="/ia", tags=["Asistente solar"])


class MensajeHistorial(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(max_length=4000)
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)


class MensajeChat(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    history: list[MensajeHistorial] = Field(default_factory=list, max_length=30)

    @field_validator("message")
    @classmethod
    def validar_mensaje(cls, valor: str) -> str:
        valor = valor.strip()
        if not valor:
<<<<<<< HEAD
            raise ValueError("Escribe un mensaje para continuar.")
=======
            raise ValueError("Escriba un mensaje para continuar")
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
        return valor


def _compilar(*frases: str) -> re.Pattern:
    return re.compile("|".join(rf"\b{re.escape(f)}\b" for f in frases))


def normalizar(texto: str) -> str:
    """Reconoce consultas con o sin tildes, mayúsculas y signos."""
    texto = unicodedata.normalize("NFKD", texto.lower())
<<<<<<< HEAD
    texto = "".join(c for c in texto if not unicodedata.combining(c))
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9\s]", " ", texto)).strip()


CATALOGO = {"label": "🛒 Ver productos", "url": "/catalogo"}
COTIZADOR = {"label": "☀️ Cotizar un kit", "url": "/cotizador"}
PEDIDOS = {"label": "📦 Ver mis pedidos", "url": "/mis-pedidos"}
COTIZACIONES = {"label": "📋 Ver mis cotizaciones", "url": "/mis-cotizaciones"}
AGENDA = {"label": "📅 Agendar una visita", "url": "/agenda"}

RE_SALUDO = re.compile(r"^(hola+|holi|buenos dias|buenas tardes|buenas noches|buenas)\b")
SALUDOS_EXTRA = {"", "como estas", "que tal", "como estas hoy"}
GRACIAS = {
    "gracias", "muchas gracias", "muchisimas gracias",
    "ok gracias", "perfecto gracias", "genial gracias", "bueno gracias",
}
DESPEDIDAS = {
    "adios", "chao", "chau", "hasta luego", "nos vemos", "gracias adios", "gracias chao",
}

RE_SISTEMAS = _compilar("on grid", "ongrid", "off grid", "offgrid", "hibrido")
RE_COMPARAR = _compilar("diferencia", "diferencias", "comparar", "comparacion", "cual es mejor")
RE_DEFINIR = _compilar("que es", "como funciona", "explicame", "significa")
RE_HIBRIDO = _compilar("hibrido")
RE_OFFGRID = _compilar("off grid", "offgrid")
RE_PRODUCTOS = _compilar(
    "producto", "productos", "catalogo", "panel", "paneles",
    "inversor", "inversores", "bateria", "baterias", "kit", "kits",
    "precio", "precios", "stock",
)
RE_PRECIOS = _compilar("precio", "precios", "cuesta", "cuestan", "stock")
RE_PEDIDOS = _compilar(
    "pedido", "pedidos", "mis compras", "mi compra", "seguimiento", "despacho", "envio",
)

REGLAS_PREVIAS = [
    (
        _compilar(
            "me estas mostrando los pedidos", "me estas mostrando pedidos",
            "me muestras los pedidos", "me muestras pedidos",
            "no quiero pedidos", "no quiero ver pedidos", "no pedi pedidos",
            "productos no pedidos", "no los pedidos", "te pedi productos", "te dije productos",
        ),
        "Disculpa la confusión 😊. Me pediste ver productos y te indiqué tus pedidos por error. "
        "Este es el enlace correcto al catálogo. Puedes abrirlo con el botón de abajo.",
        [CATALOGO],
    ),
    (
        _compilar(
            "no entendiste", "no me entendiste", "eso no pregunte",
            "eso no te pregunte", "no es lo que pedi", "no responde mi pregunta",
        ),
        "Disculpa, entendí mal tu consulta. ¿Podrías decirme qué necesitas saber? "
        "Por ejemplo: ver productos, revisar un pedido o cotizar un kit solar.",
        [CATALOGO, PEDIDOS, COTIZADOR],
    ),
]

REGLAS_GENERALES = [
    (
        _compilar(
            "como funcionan los paneles", "como funciona un panel",
            "que es un panel solar", "que son los paneles solares", "como funciona la energia solar",
        ),
        "¡Claro! 😊 Los paneles solares fotovoltaicos convierten la luz del sol en electricidad. "
        "Un inversor transforma esa energía para que puedas usarla en tu hogar. "
        "La producción depende del sol disponible, las sombras, la orientación y la instalación.",
        [CATALOGO, COTIZADOR],
    ),
    (
        _compilar("kwh", "consumo mensual", "donde veo mi consumo", "como saber mi consumo", "boleta"),
        "¡Te ayudo! 😊 Busca en tu boleta eléctrica el consumo expresado en kWh. "
        "Para el cotizador necesitas el consumo mensual, no el monto en pesos. "
        "Revisa también el período facturado para confirmar que corresponde a un mes.",
        [COTIZADOR],
    ),
    (
        _compilar(
            "cobertura", "comunas", "ciudades", "valparaiso", "vina del mar",
            "concon", "quilpue", "villa alemana", "donde atienden",
        ),
        "¡Con gusto! 😊 Las comunas configuradas en el cotizador son Valparaíso, Viña del Mar, "
        "Concón, Quilpué y Villa Alemana. Si necesitas atención en otra comuna, "
        "hay que confirmar la disponibilidad con el equipo.",
        [COTIZADOR, AGENDA],
    ),
    (
        _compilar(
            "agenda", "agendar", "visita", "visitas", "horario",
            "horarios", "cita", "reprogramar", "cancelar visita", "reservar",
        ),
        "¡Con gusto te oriento! 😊 Abre la agenda para revisar las opciones de visita técnica "
        "y gestionar tu solicitud. Desde este chat no realizo reservas ni confirmo horarios.",
        [AGENDA],
    ),
    (
        _compilar(
            "garantia", "garantias", "certificacion", "sec",
            "plazo de instalacion", "cuanto demora la instalacion",
        ),
        "¡Buena pregunta! 😊 Esos detalles deben confirmarse con el equipo según el producto y la instalación. "
        "No tengo información verificada para darte una garantía, certificación o plazo específico. "
        "Puedes solicitar orientación mediante una visita técnica.",
        [AGENDA],
    ),
    (
        _compilar(
            "mis cotizaciones", "ver cotizaciones", "ver mi cotizacion",
            "cotizaciones guardadas", "cotizacion guardada", "no se guarda", "no se guardo",
        ),
        "¡Claro! 😊 Puedes revisar tus cotizaciones guardadas en Mis cotizaciones con tu sesión iniciada. "
        "Si una no aparece, comprueba que la aplicación haya confirmado que se guardó. "
        "Desde aquí no puedo verificar los registros de tu cuenta.",
        [COTIZACIONES],
    ),
]

RE_COTIZAR = _compilar(
    "cotizar", "cotizacion", "cotizador", "presupuesto", "recomendar", "recomiendas",
    "recomendacion", "cuantos paneles", "que kit necesito", "que kit me sirve", "cuanto puedo ahorrar",
)
RE_AYUDA = _compilar("ayuda", "ayudame", "que puedes hacer", "que haces", "como me puedes ayudar")


def responder(payload: MensajeChat, texto: str, acciones: list[dict] | None = None) -> dict:
    hay_previos = any(m.get("role") == "user" for m in payload.history)
    if not hay_previos and not texto.startswith("¡Hola"):
        texto = f"¡Hola! 😊 {texto}"
    return {"reply": texto, "actions": acciones or []}
=======
    texto = "".join(letra for letra in texto if not unicodedata.combining(letra))
    texto = re.sub(r"[^a-z0-9\s]", " ", texto)
    return " ".join(texto.split())


def patron(*frases: str) -> re.Pattern:
    alternativas = "|".join(re.escape(frase) for frase in frases)
    return re.compile(rf"\b(?:{alternativas})\b")


def responder(texto: str) -> dict:
    # El frontend muestra reply como texto y no recibe enlaces.
    return {"reply": texto, "actions": []}


# Respuestas que se muestran en el chat

RESPUESTA_SALUDO = "Hola cuénteme en qué puedo ayudarle"

FUERA_DE_TEMA = (
    "Puedo ayudarle con consultas relacionadas con esta tienda "
    "y su funcionamiento"
)

PRODUCTOS = (
    "Seleccione Productos en el menú principal de la tienda\n"
    "Si está en el celular abra primero el menú de navegación"
)

COTIZADOR = (
    "Seleccione Cotizador en el menú principal\n"
    "Ingrese su comuna y el consumo mensual en kWh que aparece en su boleta"
)

MIS_COMPRAS = (
    "Inicie sesión y abra el menú de usuario en la parte superior de la tienda\n"
    "Seleccione Mis Compras para revisar sus pedidos"
)

MIS_COTIZACIONES = (
    "Inicie sesión en la tienda\n"
    "Seleccione Cotizador en el menú principal\n"
    "Luego seleccione Mis cotizaciones"
)

AGENDA = (
    "Seleccione Agenda en el menú principal\n"
    "Ahí puede revisar los horarios disponibles para una visita técnica"
)

ACCESO_GENERAL = (
    "Puede usar este chat y ver los productos sin iniciar sesión\n"
    "Para revisar Mis Compras o Mis cotizaciones necesita entrar a su cuenta"
)

PASOS_LOGIN = (
    "Seleccione la opción de iniciar sesión en la parte superior de la tienda\n"
    "Ingrese su correo y su contraseña"
)

PREGUNTA_OBJETIVO = (
    "Busca ahorrar en su cuenta de luz o tener respaldo durante un corte"
)

PREGUNTA_SECCION = (
    "Quiere ver los productos disponibles o revisar una compra que ya realizó"
)


# Frases que reconoce el asistente

SALUDO = re.compile(
    r"^(?:hola+|holi|buenos dias|buen dia|buenas tardes|buenas noches|buenas)\b"
)

SALUDOS_CORTOS = {
    "como estas", "como esta", "que tal", "como estas hoy",
}

GRACIAS = {
    "gracias", "muchas gracias", "muchisimas gracias",
    "ok gracias", "perfecto gracias", "genial gracias", "bueno gracias",
}

DESPEDIDAS = {
    "adios", "chao", "chau", "hasta luego", "nos vemos",
    "gracias adios", "gracias chao",
}

COMO_INGRESAR = patron(
    "como inicio sesion", "como iniciar sesion", "como puedo iniciar sesion",
    "donde inicio sesion", "donde puedo iniciar sesion",
    "como entro a mi cuenta", "como puedo entrar a mi cuenta",
    "como ingresar a mi cuenta", "como acceder a mi cuenta",
    "como hago para iniciar sesion",
)

ACCESO_CUENTA = patron(
    "iniciar sesion", "inicio sesion", "inicia sesion", "inicie sesion",
    "entrar a mi cuenta", "entrar en mi cuenta", "ingresar a mi cuenta",
    "entrar a la cuenta", "acceder a mi cuenta", "entro a mi cuenta",
    "necesito una cuenta", "necesito cuenta", "tener una cuenta",
    "registrarme", "estar registrado", "estar registrada",
    "sin cuenta", "sin sesion", "loguearme", "logearme", "login",
)

COTIZACIONES_GUARDADAS = patron(
    "mis cotizaciones", "ver cotizaciones", "ver mi cotizacion",
    "cotizaciones guardadas", "cotizacion guardada",
    "guardar mi cotizacion", "guardar la cotizacion", "guardar una cotizacion",
    "no se guarda", "no se guardo",
)

VER_PEDIDOS = patron(
    "pedido", "pedidos", "mis compras", "mi compra",
    "seguimiento", "despacho", "envio", "lo que compre",
)

VER_PRODUCTOS = patron(
    "producto", "productos", "catalogo", "panel", "paneles",
    "inversor", "inversores", "bateria", "baterias",
    "kit", "kits", "stock", "precio", "precios", "cuesta", "cuestan",
)

USAR_CHAT = patron("chat", "chatbot", "asistente", "hablar contigo")

ELEGIR_KIT = patron(
    "elegir un kit", "elegir kit", "escoger un kit",
    "ayuda para elegir", "ayudeme a elegir", "ayudame a elegir",
)

COTIZAR = patron(
    "cotizar", "cotizacion", "cotizador", "presupuesto",
    "recomendar", "recomiendas", "recomienda", "recomendacion",
    "cuantos paneles", "que kit necesito", "que kit me sirve",
    "cuanto puedo ahorrar",
)

SISTEMA_HIBRIDO = patron("hibrido")
SISTEMA_OFF_GRID = patron("off grid", "offgrid")
SISTEMA_ON_GRID = patron("on grid", "ongrid")

COMPARAR = patron(
    "diferencia", "diferencias", "comparar", "comparacion", "cual es mejor",
)

DEFINIR = patron(
    "que es", "como funciona", "explicame", "expliqueme", "significa",
)

AYUDA = patron(
    "ayuda", "ayudame", "ayudeme", "que puedes hacer",
    "que puede hacer", "que haces", "como funciona el chat",
)


REGLAS = [
    (
        patron(
            "te pedi productos", "te dije productos", "productos no pedidos",
            "no quiero pedidos", "no quiero ver pedidos", "no pedi pedidos",
            "me estas mostrando los pedidos", "me estas mostrando pedidos",
            "me muestras los pedidos", "me muestras pedidos", "no los pedidos",
        ),
        PRODUCTOS,
    ),
    (
        COTIZACIONES_GUARDADAS,
        MIS_COTIZACIONES,
    ),
    (
        patron(
            "como funcionan los paneles", "como funciona un panel",
            "que es un panel solar", "que son los paneles solares",
            "como funciona la energia solar",
        ),
        "Los paneles solares convierten la luz del sol en electricidad\n"
        "Un inversor transforma esa energía para que pueda usarla en su hogar",
    ),
    (
        patron("kwh", "boleta", "consumo mensual", "donde veo mi consumo"),
        "Busque en su boleta eléctrica el consumo del mes expresado en kWh\n"
        "Seleccione Cotizador en el menú principal e ingrese ese valor",
    ),
    (
        patron(
            "cobertura", "comuna", "comunas", "ciudades", "valparaiso",
            "vina del mar", "concon", "quilpue", "villa alemana", "donde atienden",
        ),
        "Seleccione Cotizador en el menú principal\n"
        "Abra la lista de comunas para revisar si aparece la suya",
    ),
    (
        patron(
            "agenda", "agendar", "agendo", "visita", "visitas", "horario",
            "horarios", "cita", "reprogramar", "cancelar visita", "reservar",
        ),
        AGENDA,
    ),
    (
        patron(
            "garantia", "garantias", "certificacion", "sec",
            "plazo de instalacion", "cuanto demora la instalacion",
        ),
        "El equipo puede confirmar esos detalles según el producto "
        "y las condiciones de instalación\n"
        "Para solicitar una visita seleccione Agenda en el menú principal",
    ),
    (
        patron(
            "no entendiste", "no me entendiste", "eso no pregunte",
            "eso no te pregunte", "no es lo que pedi", "no responde mi pregunta",
        ),
        "Cuénteme qué necesita hacer en la tienda\n"
        "Por ejemplo puede indicarme si quiere revisar un pedido o elegir un kit",
    ),
]


def responder_acceso(consulta: str) -> str:
    if VER_PEDIDOS.search(consulta):
        return (
            "Sí necesita iniciar sesión para revisar sus pedidos\n"
            "Abra el menú de usuario y seleccione Mis Compras"
        )

    if COTIZACIONES_GUARDADAS.search(consulta):
        return (
            "Sí necesita iniciar sesión para guardar o revisar sus cotizaciones\n"
            "Seleccione Cotizador y luego Mis cotizaciones"
        )

    if USAR_CHAT.search(consulta):
        return (
            "Puede usar este chat sin iniciar sesión\n"
            "Cuénteme en qué puedo ayudarle"
        )

    if VER_PRODUCTOS.search(consulta):
        return (
            "Puede revisar el catálogo sin iniciar sesión\n"
            "Seleccione Productos en el menú principal"
        )

    return ACCESO_GENERAL


def continuar_conversacion(payload: MensajeChat, consulta: str) -> str | None:
    if not payload.history:
        return None

    ultimo = payload.history[-1]
    if ultimo.role != "assistant":
        return None

    ultima_respuesta = normalizar(ultimo.content)

    if ultima_respuesta.endswith(normalizar(PREGUNTA_OBJETIVO)):
        if consulta in {
            "ahorro", "ahorrar", "quiero ahorrar", "solo ahorrar",
            "busco ahorrar", "ahorrar en mi cuenta",
        }:
            return (
                "Para evaluar el ahorro tenga a mano su boleta eléctrica\n"
                + COTIZADOR
            )

        if consulta in {
            "respaldo", "quiero respaldo", "tener respaldo",
            "quiero tener respaldo", "busco respaldo", "ambos",
            "ambas", "las dos", "los dos", "ambas cosas", "ahorro y respaldo",
        }:
            return (
                "Anote qué equipos necesita mantener encendidos durante "
                "un corte y por cuántas horas\n"
                "Para iniciar su cotización seleccione Cotizador "
                "en el menú principal"
            )

    if ultima_respuesta.endswith(normalizar(PREGUNTA_SECCION)):
        if consulta in {"la primera", "la primera opcion", "los productos"}:
            return PRODUCTOS

        if consulta in {"la segunda", "la segunda opcion", "mi compra", "la compra"}:
            return MIS_COMPRAS

    return None
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)


@router.post("/chat")
def chat(payload: MensajeChat):
    texto = normalizar(payload.message)
<<<<<<< HEAD
    saludo = RE_SALUDO.match(texto)
    consulta = texto[saludo.end():].strip() if saludo else texto

    if (saludo and consulta in SALUDOS_EXTRA) or texto in (SALUDOS_EXTRA - {""}):
        return responder(
            payload,
            "¡Hola! 😊 Qué gusto saludarte. Estoy aquí para ayudarte con energía solar. "
            "Puedes preguntarme por nuestros productos, cómo cotizar un kit o cómo agendar una visita. "
            "¿En qué te puedo ayudar?",
        )

    for patron, respuesta, acciones in REGLAS_PREVIAS:
        if patron.search(texto):
            return responder(payload, respuesta, acciones)

    if texto in GRACIAS:
        return responder(payload, "¡Con mucho gusto! 😊 Si tienes otra pregunta, aquí estoy para ayudarte.")

    if texto in DESPEDIDAS:
        return responder(payload, "¡Hasta luego! 😊 Gracias por visitarnos. Que tengas un excelente día.")

    if RE_SISTEMAS.search(texto):
        if RE_COMPARAR.search(texto):
            return responder(
                payload,
                "¡Claro! 😊 La diferencia principal es cómo se conectan y almacenan la energía:\n\n"
                "• On-grid: funciona conectado a la red eléctrica. Un sistema convencional se apaga si hay un corte de luz.\n"
                "• Híbrido: puede combinar paneles, red y baterías. El respaldo durante cortes depende del equipo y de cómo esté instalado.\n"
                "• Off-grid: funciona sin conexión a la red y necesita un diseño que cubra tu consumo y autonomía.\n\n"
                "¿Buscas ahorrar en tu cuenta o también tener respaldo cuando se corta la luz?",
                [COTIZADOR, AGENDA],
            )
        if RE_DEFINIR.search(texto):
            if RE_HIBRIDO.search(texto):
                explicacion = (
                    "Un sistema híbrido combina energía solar con la red y puede incorporar baterías. "
                    "El respaldo durante un corte depende del inversor, las baterías y la instalación."
                )
            elif RE_OFFGRID.search(texto):
                explicacion = (
                    "Un sistema off-grid funciona sin conexión a la red eléctrica. Habitualmente usa baterías "
                    "y necesita dimensionarse según tu consumo y la autonomía requerida."
                )
            else:
                explicacion = (
                    "Un sistema on-grid funciona conectado a la red eléctrica y permite aprovechar la energía de los paneles. "
                    "Un sistema convencional se apaga durante un corte de luz por seguridad."
=======
    saludo = SALUDO.match(texto)
    consulta = texto[saludo.end():].strip() if saludo else texto

    # Cuando el saludo viene acompañado de una consulta se atiende la consulta.
    if (saludo and not consulta) or consulta in SALUDOS_CORTOS:
        return responder(RESPUESTA_SALUDO)

    if COMO_INGRESAR.search(consulta):
        return responder(PASOS_LOGIN)

    if ACCESO_CUENTA.search(consulta):
        return responder(responder_acceso(consulta))

    seguimiento = continuar_conversacion(payload, consulta)
    if seguimiento:
        return responder(seguimiento)

    if consulta in GRACIAS:
        return responder("De nada")

    if consulta in DESPEDIDAS:
        return responder("Hasta luego\nQue tenga un buen día")

    if ELEGIR_KIT.search(consulta):
        return responder(PREGUNTA_OBJETIVO)

    for expresion, respuesta in REGLAS:
        if expresion.search(consulta):
            return responder(respuesta)

    es_hibrido = bool(SISTEMA_HIBRIDO.search(consulta))
    es_off_grid = bool(SISTEMA_OFF_GRID.search(consulta))
    es_on_grid = bool(SISTEMA_ON_GRID.search(consulta))

    if es_hibrido or es_off_grid or es_on_grid:
        if COMPARAR.search(consulta):
            return responder(
                "Un sistema on grid funciona conectado a la red eléctrica\n"
                "Un sistema híbrido puede usar energía solar junto con la red y baterías\n"
                "Un sistema off grid funciona de forma independiente de la red\n\n"
                + PREGUNTA_OBJETIVO
            )

        if DEFINIR.search(consulta):
            if es_hibrido:
                return responder(
                    "Un sistema híbrido combina energía solar con la red "
                    "y puede incorporar baterías\n"
                    "El respaldo depende de los equipos y de la instalación"
                )

            if es_off_grid:
                return responder(
                    "Un sistema off grid funciona de manera independiente "
                    "de la red eléctrica\n"
                    "Se dimensiona según su consumo y la autonomía que necesita"
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
                )
            return responder(payload, f"¡Con gusto! 😊 {explicacion}", [COTIZADOR, AGENDA])

<<<<<<< HEAD
    for patron, respuesta, acciones in REGLAS_GENERALES:
        if patron.search(texto):
            return responder(payload, respuesta, acciones)

    quiere_productos = bool(RE_PRODUCTOS.search(texto))
    quiere_pedidos = bool(RE_PEDIDOS.search(texto))

    if quiere_productos and quiere_pedidos:
        return responder(
            payload,
            "Te ayudo 😊. El catálogo muestra los productos para comprar y Mis pedidos muestra tus compras realizadas. "
            "¿Cuál de las dos secciones necesitas revisar?",
            [CATALOGO, PEDIDOS],
        )

    if quiere_pedidos:
        return responder(
            payload,
            "¡Claro! 😊 Puedes revisar tus compras en Mis pedidos con tu sesión iniciada. "
            "Desde este chat no puedo consultar tus pedidos personales ni confirmar pagos o fechas de entrega.",
            [PEDIDOS],
        )

    if RE_COTIZAR.search(texto):
        return responder(
            payload,
            "¡Con gusto te ayudo a empezar! 😊 En el cotizador puedes ingresar tu consumo mensual, comuna y los otros "
            "datos solicitados para obtener una recomendación preliminar. La selección final necesita una revisión técnica de tu caso.",
            [COTIZADOR, AGENDA],
        )

    if quiere_productos:
        respuesta = (
            "¡Claro! 😊 Puedes consultar los precios y la disponibilidad publicados en el catálogo. "
            "Desde este chat no consulto el stock en tiempo real, así que no quiero darte un dato incorrecto."
            if RE_PRECIOS.search(texto)
            else "¡Claro! 😊 Aquí puedes abrir nuestro catálogo y revisar los productos publicados. "
            "Si necesitas elegir un kit según tu consumo, también puedes usar el cotizador."
=======
            return responder(
                "Un sistema on grid funciona conectado a la red eléctrica "
                "y permite usar la energía de los paneles en su hogar"
            )

    quiere_productos = bool(VER_PRODUCTOS.search(consulta))
    quiere_pedidos = bool(VER_PEDIDOS.search(consulta))

    if quiere_productos and quiere_pedidos:
        return responder(PREGUNTA_SECCION)

    if quiere_pedidos:
        return responder(MIS_COMPRAS)

    if COTIZAR.search(consulta):
        return responder(COTIZADOR)

    if quiere_productos:
        return responder(PRODUCTOS)

    if AYUDA.search(consulta):
        return responder(
            "Puedo indicarle cómo encontrar productos o elegir un kit solar\n"
            "También puedo explicarle cómo revisar sus compras "
            "o solicitar una visita"
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
        )
        return responder(payload, respuesta, [CATALOGO, COTIZADOR])

<<<<<<< HEAD
    if RE_AYUDA.search(texto):
        return responder(
            payload,
            "¡Con gusto! 😊 Puedo explicarte conceptos básicos de energía solar y orientarte para ver productos, "
            "cotizar un kit, revisar tus pedidos o agendar una visita. ¿Qué necesitas hacer?",
            [CATALOGO, COTIZADOR, PEDIDOS, AGENDA],
        )

    return responder(
        payload,
        "Quiero ayudarte bien 😊, pero no identifiqué con claridad tu consulta. ¿Puedes darme un poco más de detalle?",
    )
=======
    return responder(FUERA_DE_TEMA)
>>>>>>> 4471dcc (Mejora el chatbot y actualiza los textos del cotizador solar)
