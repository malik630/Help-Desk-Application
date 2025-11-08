const express = require("express");
const statsController = require("../controllers/statsController");
const { auth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.use(auth);

// Routes utilisateurs privilégiés
router.get(
  "/dashboard",
  requireRole("UTILISATEUR_PRIVILEGIE"),
  statsController.getDashboard
);
router.get(
  "/activity",
  requireRole("UTILISATEUR_PRIVILEGIE"),
  statsController.getUserActivityReport
); // Without userId
router.get(
  "/activity/:userId",
  requireRole("UTILISATEUR_PRIVILEGIE"),
  statsController.getUserActivityReport
); // With userId
router.get(
  "/department/:departmentId",
  requireRole("UTILISATEUR_PRIVILEGIE"),
  statsController.getDepartmentStats
);
router.get(
  "/department",
  requireRole("UTILISATEUR_PRIVILEGIE"),
  statsController.getDepartmentStats
);
router.get(
  "/global",
  requireRole("UTILISATEUR_PRIVILEGIE"),
  statsController.getGlobalStats
);

module.exports = router;
