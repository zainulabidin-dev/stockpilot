import { Router } from "express";

export function suppliersRouter(service) {
  const router = Router();

  router.get("/", async (req, res, next) => {
    try {
      res.json({ suppliers: await service.listSuppliers() });
    } catch (err) { next(err); }
  });

  router.post("/", async (req, res, next) => {
    try {
      res.status(201).json({ supplier: await service.createSupplier(req.body) });
    } catch (err) { next(err); }
  });

  router.patch("/:id", async (req, res, next) => {
    try {
      res.json({ supplier: await service.updateSupplier(req.params.id, req.body) });
    } catch (err) { next(err); }
  });

  router.delete("/:id", async (req, res, next) => {
    try {
      res.json(await service.deleteSupplier(req.params.id));
    } catch (err) { next(err); }
  });

  return router;
}
