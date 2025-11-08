const prisma = require("../config/database");

const departmentController = {
  // Lister les directions d'entreprise non supprimées
  async getEnterpriseDirections(req, res) {
    try {
      const directions = await prisma.directionEntreprise.findMany({
        where: { isDeleted: false },
        include: {
          _count: {
            select: {
              utilisateurs: true,
            },
          },
        },
        orderBy: { nomDirection: "asc" },
      });

      res.json({ directions });
    } catch (error) {
      console.error("Erreur directions entreprise:", error);
      res.status(500).json({
        message: "Erreur lors de la récupération des directions",
      });
    }
  },

  // Lister les départements informatiques non supprimés
  async getITDepartments(req, res) {
    try {
      const departments = await prisma.departementInformatique.findMany({
        where: { isDeleted: false },
        include: {
          _count: {
            select: {
              utilisateurs: true,
              sousCategories: true,
            },
          },
        },
        orderBy: { nomDepartement: "asc" },
      });

      res.json({ departments });
    } catch (error) {
      console.error("Erreur départements IT:", error);
      res.status(500).json({
        message: "Erreur lors de la récupération des départements IT",
      });
    }
  },

  // Créer une direction d'entreprise (Administrateur uniquement)
  async createEnterpriseDirection(req, res) {
    try {
      const { nomDirection, description, chefDirection, localisation } =
        req.body;

      // Vérifier l'unicité du nom
      const existingDirection = await prisma.directionEntreprise.findFirst({
        where: {
          nomDirection,
          isDeleted: false,
        },
      });

      if (existingDirection) {
        return res.status(409).json({
          message: "Une direction avec ce nom existe déjà",
        });
      }

      const direction = await prisma.directionEntreprise.create({
        data: {
          nomDirection,
          description,
          chefDirection,
          localisation,
        },
        include: {
          _count: {
            select: {
              utilisateurs: true,
            },
          },
        },
      });

      res.status(201).json({
        message: "Direction créée avec succès",
        direction,
      });
    } catch (error) {
      console.error("Erreur création direction:", error);
      res.status(500).json({
        message: "Erreur lors de la création de la direction",
      });
    }
  },

  // Créer un département informatique (Administrateur uniquement)
  async createITDepartment(req, res) {
    try {
      const { nomDepartement, description, specialite } = req.body;

      // Vérifier l'unicité du nom
      const existingDepartment = await prisma.departementInformatique.findFirst(
        {
          where: {
            nomDepartement,
            isDeleted: false,
          },
        }
      );

      if (existingDepartment) {
        return res.status(409).json({
          message: "Un département avec ce nom existe déjà",
        });
      }

      const department = await prisma.departementInformatique.create({
        data: {
          nomDepartement,
          description,
          specialite,
        },
        include: {
          _count: {
            select: {
              utilisateurs: true,
              sousCategories: true,
            },
          },
        },
      });

      res.status(201).json({
        message: "Département informatique créé avec succès",
        department,
      });
    } catch (error) {
      console.error("Erreur création département IT:", error);
      res.status(500).json({
        message: "Erreur lors de la création du département informatique",
      });
    }
  },

  // Mettre à jour une direction d'entreprise (Administrateur uniquement)
  async updateEnterpriseDirection(req, res) {
    try {
      const { directionId } = req.params;
      const { nomDirection, description, chefDirection, localisation } =
        req.body;

      const existingDirection = await prisma.directionEntreprise.findFirst({
        where: {
          id: parseInt(directionId),
          isDeleted: false,
        },
      });

      if (!existingDirection) {
        return res.status(404).json({ message: "Direction non trouvée" });
      }

      // Vérifier l'unicité du nom si modifié
      if (nomDirection !== existingDirection.nomDirection) {
        const duplicateDirection = await prisma.directionEntreprise.findFirst({
          where: {
            nomDirection,
            isDeleted: false,
            NOT: { id: parseInt(directionId) },
          },
        });

        if (duplicateDirection) {
          return res.status(409).json({
            message: "Une direction avec ce nom existe déjà",
          });
        }
      }

      const direction = await prisma.directionEntreprise.update({
        where: { id: parseInt(directionId) },
        data: {
          nomDirection,
          description,
          chefDirection,
          localisation,
        },
        include: {
          _count: {
            select: {
              utilisateurs: true,
            },
          },
        },
      });

      res.json({
        message: "Direction mise à jour avec succès",
        direction,
      });
    } catch (error) {
      console.error("Erreur mise à jour direction:", error);
      res.status(500).json({
        message: "Erreur lors de la mise à jour de la direction",
      });
    }
  },

  // Mettre à jour un département informatique (Administrateur uniquement)
  async updateITDepartment(req, res) {
    try {
      const { departmentId } = req.params;
      const { nomDepartement, description, specialite } = req.body;

      const existingDepartment = await prisma.departementInformatique.findFirst(
        {
          where: {
            id: parseInt(departmentId),
            isDeleted: false,
          },
        }
      );

      if (!existingDepartment) {
        return res.status(404).json({ message: "Département non trouvé" });
      }

      // Vérifier l'unicité du nom si modifié
      if (nomDepartement !== existingDepartment.nomDepartement) {
        const duplicateDepartment =
          await prisma.departementInformatique.findFirst({
            where: {
              nomDepartement,
              isDeleted: false,
              NOT: { id: parseInt(departmentId) },
            },
          });

        if (duplicateDepartment) {
          return res.status(409).json({
            message: "Un département avec ce nom existe déjà",
          });
        }
      }

      const department = await prisma.departementInformatique.update({
        where: { id: parseInt(departmentId) },
        data: {
          nomDepartement,
          description,
          specialite,
        },
        include: {
          _count: {
            select: {
              utilisateurs: true,
              sousCategories: true,
            },
          },
        },
      });

      res.json({
        message: "Département informatique mis à jour avec succès",
        department,
      });
    } catch (error) {
      console.error("Erreur mise à jour département IT:", error);
      res.status(500).json({
        message: "Erreur lors de la mise à jour du département informatique",
      });
    }
  },

  // Supprimer logiquement une direction d'entreprise (Administrateur uniquement)
  async deleteEnterpriseDirection(req, res) {
    try {
      const { directionId } = req.params;

      const direction = await prisma.directionEntreprise.findFirst({
        where: {
          id: parseInt(directionId),
          isDeleted: false,
        },
        include: {
          utilisateurs: true,
        },
      });

      if (!direction) {
        return res.status(404).json({ message: "Direction non trouvée" });
      }

      // Vérifier qu'il n'y a pas d'utilisateurs actifs dans cette direction
      if (direction.utilisateurs.length > 0) {
        return res.status(400).json({
          message:
            "Impossible de supprimer une direction qui contient des utilisateurs actifs",
        });
      }

      await prisma.directionEntreprise.update({
        where: { id: parseInt(directionId) },
        data: { isDeleted: true },
      });

      res.json({
        message: "Direction supprimée avec succès",
      });
    } catch (error) {
      console.error("Erreur suppression direction:", error);
      res.status(500).json({
        message: "Erreur lors de la suppression de la direction",
      });
    }
  },

  // Supprimer logiquement un département informatique (Administrateur uniquement)
  async deleteITDepartment(req, res) {
    try {
      const { departmentId } = req.params;

      const department = await prisma.departementInformatique.findFirst({
        where: {
          id: parseInt(departmentId),
          isDeleted: false,
        },
        include: {
          utilisateurs: true,
          sousCategories: true,
        },
      });

      if (!department) {
        return res.status(404).json({ message: "Département non trouvé" });
      }

      // Vérifier qu'il n'y a pas d'utilisateurs actifs dans ce département
      if (department.utilisateurs.length > 0) {
        return res.status(400).json({
          message:
            "Impossible de supprimer un département qui contient des utilisateurs actifs",
        });
      }

      // Supprimer logiquement toutes les sous-catégories liées
      await prisma.sousCategorie.updateMany({
        where: {
          idDeptInformatique: parseInt(departmentId),
          isDeleted: false,
        },
        data: { isDeleted: true },
      });

      // Supprimer logiquement le département
      await prisma.departementInformatique.update({
        where: { id: parseInt(departmentId) },
        data: { isDeleted: true },
      });

      res.json({
        message: "Département et ses sous-catégories supprimés avec succès",
      });
    } catch (error) {
      console.error("Erreur suppression département IT:", error);
      res.status(500).json({
        message: "Erreur lors de la suppression du département informatique",
      });
    }
  },

  // Obtenir les intervenants d'un département (pour les utilisateurs privilégiés)
  async getDepartmentIntervenants(req, res) {
    try {
      const { departmentId } = req.params;

      // Vérifier l'accès selon le rôle
      if (
        req.user.role === "UTILISATEUR_PRIVILEGIE" &&
        req.user.idDeptInformatique !== parseInt(departmentId)
      ) {
        return res.status(403).json({
          message:
            "Vous n'êtes autorisé à voir que les intervenants de votre département",
        });
      }

      const intervenants = await prisma.utilisateur.findMany({
        where: {
          idDeptInformatique: parseInt(departmentId),
          role: "INTERVENANT",
          actif: true,
        },
        select: {
          id: true,
          nom: true,
          prenom: true,
          email: true,
          numeroPoste: true,
          etage: true,
          _count: {
            select: {
              ticketsIntervention: {
                where: {
                  statut: { in: ["EN_COURS", "EN_ATTENTE"] },
                },
              },
              evaluationsRecues: true,
            },
          },
        },
        orderBy: { nom: "asc" },
      });

      res.json({ intervenants });
    } catch (error) {
      console.error("Erreur récupération intervenants:", error);
      res.status(500).json({
        message: "Erreur lors de la récupération des intervenants",
      });
    }
  },
};

module.exports = departmentController;
