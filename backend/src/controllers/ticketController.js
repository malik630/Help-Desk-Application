const prisma = require("../config/database");

const ticketController = {
  // Fonction utilitaire pour construire la clause WHERE selon le rôle
  buildWhereClauseByRole(userId, userRole, userDeptId) {
    switch (userRole) {
      case "UTILISATEUR":
        return { idUtilisateurCreateur: userId };

      case "ADMINISTRATEUR":
        // L'administrateur peut voir TOUS les tickets (lecture seule)
        return {}; // Pas de restriction

      case "UTILISATEUR_PRIVILEGIE":
        return {
          OR: [
            { idUtilisateurCreateur: userId },
            { idUtilisateurPrivilegie: userId },
            {
              sousCategorie: {
                idDeptInformatique: userDeptId,
                isDeleted: false,
              },
            },
          ],
        };

      case "INTERVENANT":
        return {
          OR: [
            { idUtilisateurCreateur: userId },
            { idIntervenantActuel: userId },
          ],
        };

      default:
        return { idUtilisateurCreateur: userId };
    }
  },

  // Fonction utilitaire pour créer une action d'audit
  async createAction(
    idUtilisateur,
    typeAction,
    ticketData = {},
    commentaire = null
  ) {
    try {
      return await prisma.action.create({
        data: {
          idUtilisateur,
          typeAction,
          idTicket: ticketData.idTicket || null,
          statutTicket: ticketData.statutTicket || null,
          prioriteTicket: ticketData.prioriteTicket || null,
          idIntervenant: ticketData.idIntervenant || null,
          dateAssignation: ticketData.dateAssignation || null,
          commentaire,
        },
      });
    } catch (error) {
      console.error("Erreur création action:", error);
      // Ne pas faire échouer l'opération principale si l'audit échoue
    }
  },

  // Créer un ticket
  async createTicket(req, res) {
    try {
      const { titre, description, priorite, idCategorie, idSousCategorie } =
        req.body;

      // Validation des données requises
      if (!titre || !description || !idCategorie || !idSousCategorie) {
        return res.status(400).json({
          message:
            "Titre, description, catégorie et sous-catégorie sont requis",
        });
      }

      // Vérifier que la catégorie et sous-catégorie existent et ne sont pas supprimées
      const sousCategorie = await prisma.sousCategorie.findUnique({
        where: {
          id: idSousCategorie,
          isDeleted: false,
        },
        include: {
          categorie: true,
          departementInformatique: true,
        },
      });

      if (!sousCategorie || !sousCategorie.categorie) {
        return res.status(404).json({
          message: "Catégorie ou sous-catégorie non trouvée ou supprimée",
        });
      }

      // Vérifier que la catégorie correspond
      if (sousCategorie.idCategorie !== idCategorie) {
        return res.status(400).json({
          message:
            "La sous-catégorie ne correspond pas à la catégorie sélectionnée",
        });
      }

      // Générer un numéro de ticket unique
      const year = new Date().getFullYear();
      const count = await prisma.ticket.count({
        where: {
          numeroTicket: {
            startsWith: `TK-${year}-`,
          },
        },
      });
      const numeroTicket = `TK-${year}-${String(count + 1).padStart(4, "0")}`;

      const ticket = await prisma.ticket.create({
        data: {
          numeroTicket,
          titre,
          description,
          priorite: priorite || "NORMALE",
          idUtilisateurCreateur: req.user.id,
          idCategorie,
          idSousCategorie,
        },
        include: {
          utilisateurCreateur: {
            include: {
              directionEntreprise: true,
            },
          },
          categorie: true,
          sousCategorie: {
            include: {
              departementInformatique: true,
            },
          },
        },
      });

      // Ajouter à l'audit avec la nouvelle table Action
      await ticketController.createAction(
        req.user.id,
        "CREATION",
        {
          idTicket: ticket.id,
          statutTicket: "OUVERT",
          prioriteTicket: ticket.priorite,
        },
        `Création du ticket ${numeroTicket}`
      );

      res.status(201).json({
        message: "Ticket créé avec succès",
        ticket,
      });
    } catch (error) {
      console.error("Erreur création ticket:", error);
      res.status(500).json({
        message: "Erreur lors de la création du ticket",
      });
    }
  },

  // Lister les tickets (selon le rôle)
  async getTickets(req, res) {
    try {
      const { page = 1, limit = 10, statut, priorite } = req.query;
      const skip = (page - 1) * limit;

      let whereClause = ticketController.buildWhereClauseByRole(
        req.user.id,
        req.user.role,
        req.user.idDeptInformatique
      );

      // Filtres additionnels
      if (statut) whereClause.statut = statut;
      if (priorite) whereClause.priorite = priorite;

      const [tickets, total] = await Promise.all([
        prisma.ticket.findMany({
          where: whereClause,
          skip: parseInt(skip),
          take: parseInt(limit),
          include: {
            utilisateurCreateur: {
              include: {
                directionEntreprise: true,
              },
            },
            utilisateurPrivilegie: {
              select: {
                id: true,
                nom: true,
                prenom: true,
              },
            },
            intervenantActuel: {
              select: {
                id: true,
                nom: true,
                prenom: true,
              },
            },
            categorie: true,
            sousCategorie: {
              include: {
                departementInformatique: true,
              },
            },
            evaluation: true,
          },
          orderBy: { dateCreation: "desc" },
        }),
        prisma.ticket.count({ where: whereClause }),
      ]);

      res.json({
        tickets,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      console.error("Erreur récupération tickets:", error);
      res.status(500).json({
        message: "Erreur lors de la récupération des tickets",
      });
    }
  },

  // Assigner un ticket (Utilisateur Privilégié uniquement)
  async assignTicket(req, res) {
    try {
      const { ticketId } = req.params;
      const { idIntervenant, priorite, solutionProposee } = req.body;

      // Vérifier les données requises
      if (!idIntervenant) {
        return res.status(400).json({
          message: "L'ID de l'intervenant est requis",
        });
      }

      // Vérifier que le ticket existe et peut être assigné
      const ticket = await prisma.ticket.findUnique({
        where: { id: parseInt(ticketId) },
        include: {
          sousCategorie: {
            include: {
              departementInformatique: true,
            },
          },
        },
      });

      if (!ticket) {
        return res.status(404).json({ message: "Ticket non trouvé" });
      }

      if (ticket.statut === "FERME") {
        return res.status(400).json({
          message: "Impossible d'assigner un ticket fermé",
        });
      }

      // Vérifier que l'utilisateur privilégié peut traiter ce ticket
      if (
        req.user.role !== "UTILISATEUR_PRIVILEGIE" ||
        ticket.sousCategorie.idDeptInformatique !== req.user.idDeptInformatique
      ) {
        return res.status(403).json({
          message: "Vous n'êtes pas autorisé à traiter ce ticket",
        });
      }

      // Vérifier que l'intervenant appartient au bon département
      const intervenant = await prisma.utilisateur.findUnique({
        where: {
          id: idIntervenant,
          role: "INTERVENANT",
          idDeptInformatique: req.user.idDeptInformatique,
          actif: true,
        },
      });

      if (!intervenant) {
        return res.status(400).json({
          message:
            "Intervenant invalide ou ne fait pas partie de votre département",
        });
      }

      const dateAssignation = new Date();

      // Mise à jour du ticket
      const updatedTicket = await prisma.ticket.update({
        where: { id: parseInt(ticketId) },
        data: {
          idUtilisateurPrivilegie: req.user.id,
          idIntervenantActuel: idIntervenant,
          priorite: priorite || ticket.priorite,
          statut: "EN_COURS",
          dateAssignation,
          solutionProposee: solutionProposee || null,
        },
        include: {
          utilisateurCreateur: true,
          utilisateurPrivilegie: true,
          intervenantActuel: true,
          categorie: true,
          sousCategorie: true,
        },
      });

      // Créer une intervention
      await prisma.intervention.create({
        data: {
          idTicket: parseInt(ticketId),
          idIntervenant: idIntervenant,
          statutIntervention: "EN_COURS",
        },
      });

      // Ajouter à l'audit
      await ticketController.createAction(
        req.user.id,
        "ASSIGNATION",
        {
          idTicket: parseInt(ticketId),
          statutTicket: "EN_COURS",
          prioriteTicket: updatedTicket.priorite,
          idIntervenant: idIntervenant,
          dateAssignation,
        },
        `Assignation à ${intervenant.prenom} ${intervenant.nom}`
      );

      res.json({
        message: "Ticket assigné avec succès",
        ticket: updatedTicket,
      });
    } catch (error) {
      console.error("Erreur assignation ticket:", error);
      res.status(500).json({
        message: "Erreur lors de l'assignation du ticket",
      });
    }
  },

  // Modifier le statut du ticket par l'intervenant
  async updateTicketStatus(req, res) {
    try {
      const { ticketId } = req.params;
      const { statut, solutionAppliquee, descriptionIntervention, tempsPasse } =
        req.body;

      // Validation des données
      if (!statut) {
        return res.status(400).json({
          message: "Le statut est requis",
        });
      }

      const ticket = await prisma.ticket.findUnique({
        where: {
          id: parseInt(ticketId),
          idIntervenantActuel: req.user.id,
        },
      });

      if (!ticket) {
        return res.status(404).json({
          message: "Ticket non trouvé ou vous n'êtes pas l'intervenant assigné",
        });
      }

      if (ticket.statut === "FERME") {
        return res.status(400).json({
          message: "Le ticket est déjà fermé",
        });
      }

      // Mettre à jour l'intervention active
      const intervention = await prisma.intervention.findFirst({
        where: {
          idTicket: parseInt(ticketId),
          idIntervenant: req.user.id,
          statutIntervention: "EN_COURS",
        },
      });

      let interventionStatus = "EN_COURS";
      if (statut === "FERME") {
        interventionStatus = "TERMINEE";
      } else if (statut === "EN_ATTENTE") {
        interventionStatus = "ECHEC";
      }

      const intTempsPasse = parseInt(tempsPasse);
      if (tempsPasse && (isNaN(intTempsPasse) || intTempsPasse < 0)) {
        return res.status(400).json({
          message: "Le temps passé doit être un nombre positif",
        });
      }

      if (intervention) {
        await prisma.intervention.update({
          where: { id: intervention.id },
          data: {
            dateFin: statut === "FERME" ? new Date() : null,
            descriptionIntervention,
            solutionAppliquee,
            tempsPasse: intTempsPasse || intervention.tempsPasse,
            statutIntervention: interventionStatus,
          },
        });
      }

      // Mettre à jour le ticket
      const updatedTicket = await prisma.ticket.update({
        where: { id: parseInt(ticketId) },
        data: {
          statut,
          dateFermeture: statut === "FERME" ? new Date() : null,
          solutionProposee: statut === "FERME" ? solutionAppliquee : null,
          // Si le ticket passe en attente, on retire l'intervenant actuel
          idIntervenantActuel:
            statut === "EN_ATTENTE" ? null : ticket.idIntervenantActuel,
        },
        include: {
          utilisateurCreateur: true,
          intervenantActuel: true,
        },
      });

      // Déterminer le type d'action
      let typeAction = "CHANGEMENT_STATUT";
      if (statut === "FERME") {
        typeAction = "FERMETURE";
      }

      // Ajouter à l'audit
      await ticketController.createAction(
        req.user.id,
        typeAction,
        {
          idTicket: parseInt(ticketId),
          statutTicket: statut,
          prioriteTicket: ticket.priorite,
          idIntervenant:
            statut === "EN_ATTENTE" ? null : ticket.idIntervenantActuel,
        },
        `Changement de statut: ${ticket.statut} → ${statut}`
      );

      res.json({
        message: `Ticket ${
          statut === "FERME" ? "fermé" : "mis à jour"
        } avec succès`,
        ticket: updatedTicket,
      });
    } catch (error) {
      console.error("Erreur mise à jour statut ticket:", error);
      res.status(500).json({
        message: "Erreur lors de la mise à jour du ticket",
      });
    }
  },

  // Évaluer un ticket
  async evaluateTicket(req, res) {
    try {
      const { ticketId } = req.params;
      const {
        note,
        commentaire,
        rapiditeIntervention,
        qualiteSolution,
        courtoisie,
      } = req.body;

      // Validation des données
      if (!note || note < 1 || note > 5) {
        return res.status(400).json({
          message: "Une note entre 1 et 5 est requise",
        });
      }

      // Vérifier que le ticket appartient à l'utilisateur et est fermé
      const ticket = await prisma.ticket.findUnique({
        where: {
          id: parseInt(ticketId),
          idUtilisateurCreateur: req.user.id,
          statut: "FERME",
        },
      });

      if (!ticket) {
        return res.status(404).json({
          message: "Ticket non trouvé, non autorisé ou non fermé",
        });
      }

      if (!ticket.idIntervenantActuel) {
        return res.status(400).json({
          message: "Impossible d'évaluer un ticket sans intervenant",
        });
      }

      // Vérifier qu'il n'y a pas déjà d'évaluation
      const existingEvaluation = await prisma.evaluation.findUnique({
        where: { idTicket: parseInt(ticketId) },
      });

      if (existingEvaluation) {
        return res.status(409).json({
          message: "Ce ticket a déjà été évalué",
        });
      }

      const evaluation = await prisma.evaluation.create({
        data: {
          idTicket: parseInt(ticketId),
          idUtilisateur: req.user.id,
          idIntervenant: ticket.idIntervenantActuel,
          note,
          commentaire,
          rapiditeIntervention,
          qualiteSolution,
          courtoisie,
        },
      });

      res.status(201).json({
        message: "Évaluation enregistrée avec succès",
        evaluation,
      });
    } catch (error) {
      console.error("Erreur évaluation:", error);
      res.status(500).json({
        message: "Erreur lors de l'évaluation",
      });
    }
  },

  // Obtenir l'historique d'un ticket
  async getTicketHistory(req, res) {
    try {
      const { ticketId } = req.params;

      // Vérifier que l'utilisateur peut voir ce ticket
      const whereClause = {
        id: parseInt(ticketId),
        ...ticketController.buildWhereClauseByRole(
          req.user.id,
          req.user.role,
          req.user.idDeptInformatique
        ),
      };

      const ticket = await prisma.ticket.findFirst({
        where: whereClause,
      });

      if (!ticket) {
        return res.status(404).json({
          message: "Ticket non trouvé ou accès non autorisé",
        });
      }

      const actions = await prisma.action.findMany({
        where: { idTicket: parseInt(ticketId) },
        include: {
          utilisateur: {
            select: { nom: true, prenom: true, role: true },
          },
        },
        orderBy: { dateAction: "desc" },
      });

      res.json({
        historique: actions,
      });
    } catch (error) {
      console.error("Erreur récupération historique:", error);
      res.status(500).json({
        message: "Erreur lors de la récupération de l'historique",
      });
    }
  },

  // Obtenir les détails d'un ticket
  async getTicketById(req, res) {
    try {
      const { ticketId } = req.params;

      const whereClause = {
        id: parseInt(ticketId),
        ...ticketController.buildWhereClauseByRole(
          req.user.id,
          req.user.role,
          req.user.idDeptInformatique
        ),
      };

      const ticket = await prisma.ticket.findFirst({
        where: whereClause,
        include: {
          utilisateurCreateur: {
            include: {
              directionEntreprise: true,
            },
          },
          utilisateurPrivilegie: {
            select: {
              id: true,
              nom: true,
              prenom: true,
            },
          },
          intervenantActuel: {
            select: {
              id: true,
              nom: true,
              prenom: true,
            },
          },
          categorie: true,
          sousCategorie: {
            include: {
              departementInformatique: true,
            },
          },
          interventions: {
            include: {
              intervenant: {
                select: { nom: true, prenom: true },
              },
            },
            orderBy: { dateDebut: "desc" },
          },
          evaluation: true,
          // Inclure les actions d'audit
          actions: {
            include: {
              utilisateur: {
                select: { nom: true, prenom: true, role: true },
              },
            },
            orderBy: { dateAction: "desc" },
          },
        },
      });

      if (!ticket) {
        return res.status(404).json({
          message: "Ticket non trouvé ou accès non autorisé",
        });
      }

      res.json({
        ticket,
      });
    } catch (error) {
      console.error("Erreur récupération ticket:", error);
      res.status(500).json({
        message: "Erreur lors de la récupération du ticket",
      });
    }
  },

  // Méthode pour réassigner un ticket
  async reassignTicket(req, res) {
    try {
      const { ticketId } = req.params;
      const { idIntervenant, commentaire } = req.body;

      if (!idIntervenant) {
        return res.status(400).json({
          message: "L'ID du nouvel intervenant est requis",
        });
      }

      const ticket = await prisma.ticket.findUnique({
        where: { id: parseInt(ticketId) },
        include: {
          sousCategorie: {
            include: {
              departementInformatique: true,
            },
          },
        },
      });

      if (!ticket) {
        return res.status(404).json({ message: "Ticket non trouvé" });
      }

      // Vérifications d'autorisation...
      if (
        req.user.role !== "UTILISATEUR_PRIVILEGIE" ||
        ticket.sousCategorie.idDeptInformatique !== req.user.idDeptInformatique
      ) {
        return res.status(403).json({
          message: "Vous n'êtes pas autorisé à traiter ce ticket",
        });
      }

      const ancienIntervenant = ticket.idIntervenantActuel;
      const dateReassignation = new Date();

      // Mettre à jour le ticket
      const updatedTicket = await prisma.ticket.update({
        where: { id: parseInt(ticketId) },
        data: {
          idIntervenantActuel: idIntervenant,
          dateAssignation: dateReassignation,
        },
        include: {
          intervenantActuel: {
            select: { nom: true, prenom: true },
          },
        },
      });

      // Créer une nouvelle intervention
      await prisma.intervention.create({
        data: {
          idTicket: parseInt(ticketId),
          idIntervenant: idIntervenant,
          statutIntervention: "EN_COURS",
        },
      });

      // Ajouter à l'audit
      await ticketController.createAction(
        req.user.id,
        "REASSIGNATION",
        {
          idTicket: parseInt(ticketId),
          statutTicket: ticket.statut,
          prioriteTicket: ticket.priorite,
          idIntervenant: idIntervenant,
          dateAssignation: dateReassignation,
        },
        commentaire ||
          `Réassignation du ticket à ${updatedTicket.intervenantActuel.prenom} ${updatedTicket.intervenantActuel.nom}`
      );

      res.json({
        message: "Ticket réassigné avec succès",
        ticket: updatedTicket,
      });
    } catch (error) {
      console.error("Erreur réassignation ticket:", error);
      res.status(500).json({
        message: "Erreur lors de la réassignation du ticket",
      });
    }
  },

  // Méthode pour changer la priorité d'un ticket
  async updateTicketPriority(req, res) {
    try {
      const { ticketId } = req.params;
      const { priorite, commentaire } = req.body;

      if (!priorite) {
        return res.status(400).json({
          message: "La nouvelle priorité est requise",
        });
      }

      const ticket = await prisma.ticket.findUnique({
        where: { id: parseInt(ticketId) },
      });

      if (!ticket) {
        return res.status(404).json({ message: "Ticket non trouvé" });
      }

      const anciennePriorite = ticket.priorite;

      const updatedTicket = await prisma.ticket.update({
        where: { id: parseInt(ticketId) },
        data: { priorite },
      });

      // Ajouter à l'audit
      await ticketController.createAction(
        req.user.id,
        "CHANGEMENT_PRIORITE",
        {
          idTicket: parseInt(ticketId),
          statutTicket: ticket.statut,
          prioriteTicket: priorite,
          idIntervenant: ticket.idIntervenantActuel,
          dateAssignation: ticket.dateAssignation,
        },
        commentaire ||
          `Changement de priorité: ${anciennePriorite} → ${priorite}`
      );

      res.json({
        message: "Priorité du ticket mise à jour avec succès",
        ticket: updatedTicket,
      });
    } catch (error) {
      console.error("Erreur mise à jour priorité:", error);
      res.status(500).json({
        message: "Erreur lors de la mise à jour de la priorité",
      });
    }
  },
};

module.exports = ticketController;
