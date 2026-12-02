import re
import unicodedata
from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel, Field, field_validator


router = APIRouter(prefix="/ia", tags=["Asistente solar"])


class MensajeHistorial(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(max_length=4000)


class MensajeChat(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    history: list[MensajeHistorial] = Field(default_factory=list, max_length=30)

    @field_validator("message")
    @classmethod
    def validar_mensaje(cls, valor: str) -> str:
        valor = valor.strip()
        if not valor:
            raise ValueError("Escriba un mensaje para continuar")
        return valor


def _compilar(*frases: str) -> re.Pattern:
    return re.compile("|".join(rf"\b{re.escape(f)}\b" for f in frases))


def normalizar(texto: str) -> str:
    texto = unicodedata.normalize("NFKD", texto.lower())
    texto = "".join(letra for letra in texto if not unicodedata.combining(letra))
    texto = re.sub(r"[^a-z0-9\s]", " ", texto)
    return " ".join(texto.split())


def patron(*frases: str) -> re.Pattern:
    alternativas = "|".join(re.escape(frase) for frase in frases)
    return re.compile(rf"\b(?:{alternativas})\b")


def responder(texto: str) -> dict:
    return {"reply": texto, "actions": []}


RESPUESTA_SALUDO = "Hola cuénteme en qué puedo ayudarle"

FUERA_DE_TEMA = (
    "Puedo ayudarle con consultas relacionadas solo con esta tienda "
    "y su funcionamiento"
)

PRODUCTOS = (
    "Seleccione Productos en el menú principal de la tienda\n"
    "Si está en el celular abra primero el menú de navegación"
)

COTIZADOR = (
    "Seleccione Cotizador en el menú principal\n"
    "Ingrese su comuna, el consumo mensual en kWh de su boleta "
    "y los demás datos solicitados\n"
    "Inicie sesión para obtener y guardar su cotización"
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


@router.post("/chat")
def chat(payload: MensajeChat):
    texto = normalizar(payload.message)
    saludo = SALUDO.match(texto)
    consulta = texto[saludo.end():].strip() if saludo else texto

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
                )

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
        )

    return responder(FUERA_DE_TEMA)