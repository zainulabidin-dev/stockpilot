import { Router } from "express";

export function movementsRouter(service) {
  const router = Router();

  router.get("/", async (req, res, next) => {
    try {
      const movements = await service.listMovements({
        productId: req.query.productId,
        limit: req.query.limit,
      });
      res.json({ movements });
    } catch (err) { next(err); }
  });

  router.post("/", async (req, res, next) => {
    try {
      const result = await service.recordMovement(req.body);
      res.status(201).json(result);
    } catch (err) { next(err); }
  });

  return router;
}
