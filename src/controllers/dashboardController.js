// controllers/dashboard.controller.js

export const dashboardController = {
  /* =====================================================
     📊 KPI DATA
  ===================================================== */

  async getKPIs(req, res) {
    try {
      const { plantId, from, to, period } = req.query;

      // TODO: Replace with DB aggregation
      return res.json([
        { label: "Generation", value: 1240, unit: "kWh", trend: "+8%" },
        { label: "Consumption", value: 1020, unit: "kWh", trend: "-2%" },
        { label: "Grid Import", value: 220, unit: "kWh", trend: "-4%" },
        { label: "Net Balance", value: 120, unit: "kWh", trend: "+6%" },
        { label: "Self Consumption", value: 68, unit: "%", trend: "+3%" },
        { label: "Grid Dependency", value: 22, unit: "%", trend: "-5%" },
        { label: "Performance Ratio", value: 82, unit: "%", trend: "+1%" },
        { label: "Plant Availability", value: 99.3, unit: "%", trend: "0%" },
      ]);
    } catch (err) {
      console.error("getKPIs error:", err);
      res.status(500).json({ message: "Failed to fetch KPIs" });
    }
  },

  /* =====================================================
     ⚡ GRID SUMMARY
  ===================================================== */

  async getGridSummary(req, res) {
    try {
      return res.json({
        import: 300,
        export: 180,
      });
    } catch (err) {
      console.error("getGridSummary error:", err);
      res.status(500).json({ message: "Failed to fetch grid summary" });
    }
  },

  /* =====================================================
     💰 FINANCIAL
  ===================================================== */

  async getFinancial(req, res) {
    try {
      return res.json({
        importCost: 12450,
        exportCredit: 3120,
        net: 9330,
      });
    } catch (err) {
      console.error("getFinancial error:", err);
      res.status(500).json({ message: "Failed to fetch financial data" });
    }
  },

  /* =====================================================
     ⚡ REALTIME ENERGY
  ===================================================== */

  async getRealtimeEnergy(req, res) {
    try {
      return res.json({
        generation: 1240,
        load: 1020,
        battery: 420,
        soc: 72,
        import: 300,
        export: 180,
      });
    } catch (err) {
      console.error("getRealtimeEnergy error:", err);
      res.status(500).json({ message: "Failed to fetch realtime energy" });
    }
  },

  /* =====================================================
     🔄 ENERGY FLOW (CHART)
  ===================================================== */

  async getEnergyFlow(req, res) {
    try {
      return res.json({
        labels: ["6AM", "8AM", "10AM", "12PM", "2PM", "4PM", "6PM"],
        generation: [10, 25, 50, 70, 65, 45, 15],
        consumption: [20, 30, 40, 50, 55, 45, 30],
      });
    } catch (err) {
      console.error("getEnergyFlow error:", err);
      res.status(500).json({ message: "Failed to fetch energy flow" });
    }
  },

  /* =====================================================
     🚨 ALERTS
  ===================================================== */

  async getAlerts(req, res) {
    try {
      return res.json([
        {
          type: "danger",
          message: "Inverter Offline",
          time: "2 min ago",
        },
        {
          type: "warning",
          message: "Low Generation",
          time: "10 min ago",
        },
        {
          type: "info",
          message: "Battery Charging",
          time: "Just now",
        },
      ]);
    } catch (err) {
      console.error("getAlerts error:", err);
      res.status(500).json({ message: "Failed to fetch alerts" });
    }
  },
};
