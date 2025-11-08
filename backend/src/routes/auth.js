const express = require("express");
const authController = require("../controllers/authController");
const { auth, requireRole } = require("../middleware/auth");
const validation = require("../middleware/validation");

const router = express.Router();

// Routes publiques
router.post("/login", authController.login);

// Routes protégées
router.get("/profile", auth, authController.getProfile);
router.put("/profile", auth, authController.updateProfile);
router.put("/change-password", auth, authController.changePassword);

router.post(
  "/register",
  auth,
  requireRole("ADMINISTRATEUR"),
  validation.validateUserCreation,
  authController.register
);

module.exports = router;
