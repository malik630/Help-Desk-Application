const express = require("express");
const userController = require("../controllers/userController");
const { auth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.use(auth);

// Routes administrateurs
router.get("/", requireRole("ADMINISTRATEUR"), userController.getUsers);
router.put(
  "/:userId",
  requireRole("ADMINISTRATEUR"),
  userController.updateUser
);
router.post(
  "/:userId/reset-password",
  requireRole("ADMINISTRATEUR"),
  userController.resetPassword
);
router.put(
  "/users/:userId/status",
  auth,
  requireRole("ADMINISTRATEUR"),
  userController.toggleUserStatus
);

// Route UTILISATEUR_PRIVILEGIE
router.get(
  "/intervenants",
  requireRole("UTILISATEUR_PRIVILEGIE"),
  userController.getIntervenants
);

// Route commune
router.get("/:userId/stats", userController.getUserStats);

router.get(
  "/:userId",
  requireRole("ADMINISTRATEUR", "UTILISATEUR_PRIVILEGIE", "INTERVENANT"),
  userController.getUserById
);

module.exports = router;
