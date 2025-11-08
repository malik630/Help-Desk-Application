const prisma = require("../config/database");
const bcrypt = require("bcryptjs");

const userController = {
  // Lister les utilisateurs (Admin uniquement)
  async getUsers(req, res) {
    try {
      const { role, departement, page = 1, limit = 20 } = req.query;
      const skip = (page - 1) * limit;

      let whereClause = {};

      if (role) whereClause.role = role;
      if (departement) {
        whereClause.OR = [
          { idDirEntreprise: parseInt(departement) },
          { idDeptInformatique: parseInt(departement) },
        ];
      }

      const [users, total] = await Promise.all([
        prisma.utilisateur.findMany({
          where: whereClause,
          skip: parseInt(skip),
          take: parseInt(limit),
          select: {
            id: true,
            nom: true,
            prenom: true,
            email: true,
            role: true,
            numeroPoste: true,
            numeroTelephone: true,
            etage: true,
            actif: true,
            dateCreation: true,
            directionEntreprise: {
              select: {
                id: true,
                nomDirection: true,
              },
            },
            departementInformatique: {
              select: {
                id: true,
                nomDepartement: true,
              },
            },
          },
          orderBy: { dateCreation: "desc" },
        }),
        prisma.utilisateur.count({ where: whereClause }),
      ]);

      res.json({
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      console.error("Erreur récupération utilisateurs:", error);
      res.status(500).json({
        message: "Erreur lors de la récupération des utilisateurs",
      });
    }
  },

  // Mettre à jour un utilisateur
  async updateUser(req, res) {
    try {
      const { userId } = req.params;
      const { nom, prenom, numeroPoste, numeroTelephone, etage, actif } =
        req.body;

      // Vérifier que l'utilisateur existe
      const existingUser = await prisma.utilisateur.findUnique({
        where: { id: parseInt(userId) },
      });

      if (!existingUser) {
        return res.status(404).json({ message: "Utilisateur non trouvé" });
      }

      const updatedUser = await prisma.utilisateur.update({
        where: { id: parseInt(userId) },
        data: {
          nom,
          prenom,
          numeroPoste,
          numeroTelephone,
          etage,
          actif,
        },
        select: {
          id: true,
          nom: true,
          prenom: true,
          email: true,
          role: true,
          numeroPoste: true,
          numeroTelephone: true,
          etage: true,
          actif: true,
          directionEntreprise: true,
          departementInformatique: true,
        },
      });

      res.json({
        message: "Utilisateur mis à jour avec succès",
        user: updatedUser,
      });
    } catch (error) {
      console.error("Erreur mise à jour utilisateur:", error);
      res.status(500).json({
        message: "Erreur lors de la mise à jour de l'utilisateur",
      });
    }
  },

  // Réinitialiser le mot de passe
  async resetPassword(req, res) {
    try {
      const { userId } = req.params;
      const { nouveauMotDePasse } = req.body;

      if (!nouveauMotDePasse || nouveauMotDePasse.length < 6) {
        return res.status(400).json({
          message: "Le mot de passe doit contenir au moins 6 caractères",
        });
      }

      const hashedPassword = await bcrypt.hash(nouveauMotDePasse, 12);

      await prisma.utilisateur.update({
        where: { id: parseInt(userId) },
        data: { motDePasse: hashedPassword },
      });

      res.json({ message: "Mot de passe réinitialisé avec succès" });
    } catch (error) {
      console.error("Erreur réinitialisation mot de passe:", error);
      res.status(500).json({
        message: "Erreur lors de la réinitialisation du mot de passe",
      });
    }
  },

  // Activer/désactiver un utilisateur (Administrateur uniquement)
  async toggleUserStatus(req, res) {
    try {
      const { userId } = req.params;
      const { actif } = req.body;

      const user = await prisma.utilisateur.findFirst({
        where: {
          id: parseInt(userId),
          actif: true,
        },
      });

      if (!user) {
        return res.status(404).json({
          message: "Utilisateur non trouvé",
        });
      }

      const updatedUser = await prisma.utilisateur.update({
        where: { id: parseInt(userId) },
        data: { actif },
        include: {
          directionEntreprise: true,
          departementInformatique: true,
        },
      });

      const { motDePasse: _, ...userWithoutPassword } = updatedUser;

      res.json({
        message: `Utilisateur ${actif ? "activé" : "désactivé"} avec succès`,
        user: userWithoutPassword,
      });
    } catch (error) {
      console.error("Erreur changement statut utilisateur:", error);
      res.status(500).json({
        message: "Erreur lors du changement de statut de l'utilisateur",
      });
    }
  },

  // Statistiques utilisateur
  async getUserStats(req, res) {
    try {
      const userId = req.params.userId || req.user.id;

      const stats = await prisma.utilisateur.findUnique({
        where: { id: parseInt(userId) },
        select: {
          id: true,
          nom: true,
          prenom: true,
          role: true,
          _count: {
            select: {
              ticketsCrees: true,
              ticketsAdministres: true,
              ticketsIntervention: true,
              interventions: true,
            },
          },
        },
      });

      if (!stats) {
        return res.status(404).json({ message: "Utilisateur non trouvé" });
      }

      // Statistiques des évaluations pour les intervenants
      let evaluationStats = null;
      if (stats.role === "INTERVENANT") {
        const evaluations = await prisma.evaluation.findMany({
          where: { idIntervenant: parseInt(userId) },
          select: {
            note: true,
            rapiditeIntervention: true,
            qualiteSolution: true,
            courtoisie: true,
          },
        });

        if (evaluations.length > 0) {
          evaluationStats = {
            totalEvaluations: evaluations.length,
            moyenneGenerale:
              evaluations.reduce((sum, e) => sum + e.note, 0) /
              evaluations.length,
            moyenneRapidite:
              evaluations.reduce(
                (sum, e) => sum + (e.rapiditeIntervention || 0),
                0
              ) / evaluations.length,
            moyenneQualite:
              evaluations.reduce(
                (sum, e) => sum + (e.qualiteSolution || 0),
                0
              ) / evaluations.length,
            moyenneCourtoisie:
              evaluations.reduce((sum, e) => sum + (e.courtoisie || 0), 0) /
              evaluations.length,
          };
        }
      }

      res.json({
        user: stats,
        evaluations: evaluationStats,
      });
    } catch (error) {
      console.error("Erreur statistiques utilisateur:", error);
      res.status(500).json({
        message: "Erreur lors de la récupération des statistiques",
      });
    }
  },
  // Route pour récupérer les intervenants d'un département
  async getIntervenants(req, res) {
    try {
      const intervenants = await prisma.utilisateur.findMany({
        where: {
          role: "INTERVENANT",
          actif: true,
          idDeptInformatique: req.user.idDeptInformatique,
        },
        select: {
          id: true,
          nom: true,
          prenom: true,
          email: true,
        },
      });

      res.json({
        intervenants,
      });
    } catch (error) {
      console.error("Erreur récupération intervenants:", error);
      res.status(500).json({
        message: "Erreur lors de la récupération des intervenants",
      });
    }
  },
  async getUserById(req, res) {
    try {
      const { userId } = req.params;

      const user = await prisma.utilisateur.findUnique({
        where: {
          id: parseInt(userId),
          actif: true, // On ne récupère que les utilisateurs actifs
        },
        select: {
          id: true,
          nom: true,
          prenom: true,
          email: true,
          role: true,
          numeroPoste: true,
          numeroTelephone: true,
          etage: true,
          actif: true,
          dateCreation: true,
          directionEntreprise: {
            select: {
              id: true,
              nomDirection: true,
            },
          },
          departementInformatique: {
            select: {
              id: true,
              nomDepartement: true,
            },
          },
        },
      });

      if (!user) {
        return res.status(404).json({
          message: "Utilisateur non trouvé ou inactif",
        });
      }

      res.json({
        user,
      });
    } catch (error) {
      console.error("Erreur récupération utilisateur:", error);
      res.status(500).json({
        message: "Erreur lors de la récupération de l'utilisateur",
      });
    }
  },
};

module.exports = userController;
