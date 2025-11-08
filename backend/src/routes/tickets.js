const express = require("express");
const ticketController = require("../controllers/ticketController");
const { auth, requireRole } = require("../middleware/auth");
const validation = require("../middleware/validation");

const router = express.Router();

// Toutes les routes nécessitent une authentification
router.use(auth);

// Routes communes (tous les utilisateurs authentifiés)
router.get("/", ticketController.getTickets);
router.get("/:ticketId", ticketController.getTicketById);
router.get("/:ticketId/history", ticketController.getTicketHistory);

router.post(
  "/",
  validation.validateTicketCreation,
  ticketController.createTicket
);

router.post(
  "/:ticketId/evaluate",
  validation.validateEvaluation,
  ticketController.evaluateTicket
);

// Routes utilisateurs privilégiés
router.put(
  "/:ticketId/assign",
  requireRole("UTILISATEUR_PRIVILEGIE"),
  ticketController.assignTicket
);

router.put(
  "/:ticketId/reassign",
  requireRole("UTILISATEUR_PRIVILEGIE"),
  ticketController.reassignTicket
);

router.put(
  "/:ticketId/priority",
  requireRole("UTILISATEUR_PRIVILEGIE"),
  ticketController.updateTicketPriority
);

// Routes intervenants
router.put(
  "/:ticketId/status",
  requireRole("INTERVENANT"),
  ticketController.updateTicketStatus
);

module.exports = router;
