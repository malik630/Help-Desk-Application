const express = require("express");
const departmentController = require("../controllers/departmentController");
const { auth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.use(auth);

// Routes de consultation
router.get("/enterprise", departmentController.getEnterpriseDirections);
router.get("/it", departmentController.getITDepartments);
router.get(
  "/it/:departmentId/intervenants",
  departmentController.getDepartmentIntervenants
);

// Routes d'administration (Administrateur uniquement)
router.post(
  "/enterprise",
  requireRole("ADMINISTRATEUR"),
  departmentController.createEnterpriseDirection
);

router.put(
  "/enterprise/:directionId",
  requireRole("ADMINISTRATEUR"),
  departmentController.updateEnterpriseDirection
);

router.delete(
  "/enterprise/:directionId",
  requireRole("ADMINISTRATEUR"),
  departmentController.deleteEnterpriseDirection
);

router.post(
  "/it",
  requireRole("ADMINISTRATEUR"),
  departmentController.createITDepartment
);

router.put(
  "/it/:departmentId",
  requireRole("ADMINISTRATEUR"),
  departmentController.updateITDepartment
);

router.delete(
  "/it/:departmentId",
  requireRole("ADMINISTRATEUR"),
  departmentController.deleteITDepartment
);

module.exports = router;
