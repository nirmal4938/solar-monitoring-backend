import { Router } from "express";
import { dashboardController } from "../controllers/dashboardController";

const router = Router();

/* 📊 Aggregated */
router.get("/kpis", dashboardController.getKPIs);
router.get("/grid-summary", dashboardController.getGridSummary);
router.get("/financial", dashboardController.getFinancial);

/* ⚡ Realtime */
router.get("/realtime-energy", dashboardController.getRealtimeEnergy);
router.get("/energy-flow", dashboardController.getEnergyFlow);

/* 🚨 Alerts */
router.get("/alerts", dashboardController.getAlerts);

export default router;
