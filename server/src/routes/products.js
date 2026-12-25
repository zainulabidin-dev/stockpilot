import { Router } from "express";

export function productsRouter(service) {
  const router = Router();

  router.get("/", async (req, res, next) => {
    try {
      const products = await service.listProducts({
        search: req.query.search,
        category: req.query.category,
        status: req.query.status,
      });
      res.json({ products });
    } catch (err) { next(err); }
  });

  router.post("/", async (req, res, next) => {
    try {
      res.status(201).json({ product: await service.createProduct(req.body) });
    } catch (err) { next(err); }
  });

  router.get("/:id", async (req, res, next) => {
    try {
      res.json({ product: await service.getProduct(req.params.id) });
    } catch (err) { next(err); }
  });

  router.patch("/:id", async (req, res, next) => {
    try {
      res.json({ product: await service.updateProduct(req.params.id, req.body) });
    } catch (err) { next(err); }
  });

  router.delete("/:id", async (req, res, next) => {
    try {
      res.json(await service.deleteProduct(req.params.id));
    } catch (err) { next(err); }
  });

  return router;
}
