import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api.js";

/**
 * Loads the whole workspace (products, movements, suppliers, stats) from the
 * API and exposes mutation helpers that refresh after each change, so every
 * view always shows server-verified numbers.
 */
export function useStockPilot() {
  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    const [nextProducts, nextMovements, nextSuppliers, nextStats] = await Promise.all([
      api.listProducts(),
      api.listMovements(),
      api.listSuppliers(),
      api.stats(),
    ]);
    setProducts(nextProducts);
    setMovements(nextMovements);
    setSuppliers(nextSuppliers);
    setStats(nextStats);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [refresh]);

  useEffect(() => {
    load();
  }, [load]);

  const mutate = useCallback(
    async (action) => {
      const result = await action();
      await refresh();
      return result;
    },
    [refresh]
  );

  return {
    products,
    movements,
    suppliers,
    stats,
    loading,
    error,
    reload: load,
    createProduct: (input) => mutate(() => api.createProduct(input)),
    updateProduct: (id, patch) => mutate(() => api.updateProduct(id, patch)),
    deleteProduct: (id) => mutate(() => api.deleteProduct(id)),
    recordMovement: (input) => mutate(() => api.recordMovement(input)),
    createSupplier: (input) => mutate(() => api.createSupplier(input)),
  };
}
