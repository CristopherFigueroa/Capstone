import axios from "axios";

const getBaseUrl = () => {
  if (process.env.NEXT_PUBLIC_API_URL) return process.env.NEXT_PUBLIC_API_URL;
  if (typeof window !== "undefined") {
    return `http://${window.location.hostname || "localhost"}:8000`;
  }
  return "http://localhost:8000";
};

const api = axios.create({
  baseURL: getBaseUrl(),
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    if (!process.env.NEXT_PUBLIC_API_URL) {
      config.baseURL = `http://${window.location.hostname || "localhost"}:8000`;
    }
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("token");
      window.dispatchEvent(new Event("auth-change"));
    }
    return Promise.reject(error);
  }
);

const data = (req) => req.then((res) => res.data);

export default api;

export const productService = {
  getAll: (params = {}) => data(api.get("/productos/", { params })),
  getById: (id) => data(api.get(`/productos/${id}`)),
  create: (productoData) => data(api.post("/productos/", productoData)),
  update: (id, productoData) => data(api.put(`/productos/${id}`, productoData)),
  delete: (id) => data(api.delete(`/productos/${id}`)),
};

export const categoryService = {
  getAll: () => data(api.get("/categorias/")),
};

export const authService = {
  login: (email, password) => {
    const formData = new URLSearchParams();
    formData.append("username", email);
    formData.append("password", password);
    return data(
      api.post("/login/", formData, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      })
    );
  },
  register: (userData) => data(api.post("/usuarios/", userData)),
  solicitarRecuperacion: (email) =>
    data(api.post("/recuperar-password/solicitar", { email })),
  confirmarRecuperacion: ({ email, codigo, nueva_password }) =>
    data(api.post("/recuperar-password/confirmar", { email, codigo, nueva_password })),
};

export const cotizacionService = {
  solicitarCotizacionIA: (payload) => data(api.post("/cotizaciones/ia", payload)),
  getAll: () => data(api.get("/cotizaciones/")),
  updateEstado: (id, nuevoEstado) =>
    data(api.put(`/cotizaciones/${id}`, null, { params: { nuevo_estado: nuevoEstado } })),
  recomendarKNN: (payload) => data(api.post("/cotizaciones/knn", payload)),
};

export const orderService = {
  getAll: () => data(api.get("/pedidos/")),
  getMyOrders: () => data(api.get("/pedidos/mis-pedidos")),
  getStats: () => data(api.get("/pedidos/stats")),
  create: (pedidoData) => data(api.post("/pedidos/", pedidoData)),
  updateEstado: (pedidoId, nuevoEstado) =>
    data(api.put(`/pedidos/${pedidoId}`, null, { params: { nuevo_estado: nuevoEstado } })),
};

export const userService = {
  getProfile: () => data(api.get("/usuarios/me")),
  updateProfile: (userData) => data(api.put("/usuarios/me", userData)),
};

export const iaService = {
  chat: (message, history = []) => data(api.post("/ia/chat", { message, history })),
};

export const agendaService = {
  getDisponibles: () => data(api.get("/agenda/disponibles")),
  getAll: () => data(api.get("/agenda/")),
  getMisCitas: () => data(api.get("/agenda/mis-citas")),
  crearTurno: (inicioIso) => data(api.post("/agenda/turnos", { inicio: inicioIso })),
  cancelar: (citaId) => data(api.put(`/agenda/${citaId}/cancelar`)),
  reprogramar: (citaId, turnoId) =>
    data(api.put(`/agenda/${citaId}/reprogramar`, { turno_id: Number(turnoId) })),
};
