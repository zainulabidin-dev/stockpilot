// Data layer for the StockPilot API. Same-origin /api in production
// (single-service Vercel deploy); local dev talks to Express on port 4300.
const API_URL = (
  import.meta.env.VITE_API_URL || (import.meta.env.PROD ? "" : "http://localhost:4300")
).replace(/\/$/, "");

async function request(path, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`${API_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      ...options,
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error || `Request failed (${res.status}).`);
    return body;
  } catch (err) {
    if (err.name === "AbortError") throw new Error("The API took too long to respond. Is the server running?");
    if (err instanceof TypeError) throw new Error("Could not reach the StockPilot API. Is the server running?");
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

export const api = {
  health: () => request("/api/health"),
  listProducts: async () => (await request("/api/products")).products,
  createProduct: async (input) => (await request("/api/products", { method: "POST", body: JSON.stringify(input) })).product,
  updateProduct: async (id, patch) => (await request(`/api/products/${id}`, { method: "PATCH", body: JSON.stringify(patch) })).product,
  deleteProduct: (id) => request(`/api/products/${id}`, { method: "DELETE" }),
  listMovements: async () => (await request("/api/movements?limit=100")).movements,
  recordMovement: (input) => request("/api/movements", { method: "POST", body: JSON.stringify(input) }),
  listSuppliers: async () => (await request("/api/suppliers")).suppliers,
  createSupplier: async (input) => (await request("/api/suppliers", { method: "POST", body: JSON.stringify(input) })).supplier,
  stats: async () => (await request("/api/stats")).stats,
};
