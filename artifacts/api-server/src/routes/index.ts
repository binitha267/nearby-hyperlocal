import { Router, type IRouter } from "express";
import healthRouter from "./health";
import providersRouter from "./providers";
import categoriesRouter from "./categories";
import requestsRouter from "./requests";
import bookingsRouter from "./bookings";
import favoritesRouter from "./favorites";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(providersRouter);
router.use(categoriesRouter);
router.use(requestsRouter);
router.use(bookingsRouter);
router.use(favoritesRouter);
router.use(dashboardRouter);

export default router;
