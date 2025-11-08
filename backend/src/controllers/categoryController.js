const prisma = require("../config/database");

const categoryController = {
  // Obtenir toutes les catégories non supprimées
  async getCategories(req, res) {
    try {
      const categories = await prisma.categorie.findMany({
        where: { isDeleted: false },
        include: {
          sousCategories: {
            include: {
              departementInformatique: true,
            },
            orderBy: { nomSousCategorie: "asc" },
          },
          _count: {
            select: { tickets: true },
          },
        },
        orderBy: { nomCategorie: "asc" },
      });

      res.json({ categories });
    } catch (error) {
      console.error("Erreur récupération catégories:", error);
      res.status(500).json({
        message: "Erreur lors de la récupération des catégories",
      });
    }
  },

  // Obtenir les sous-catégories d'une catégorie
  async getSubCategories(req, res) {
    try {
      const { categoryId } = req.params;

      const sousCategories = await prisma.sousCategorie.findMany({
        where: {
          idCategorie: parseInt(categoryId),
          isDeleted: false,
        },
        include: {
          categorie: true,
          departementInformatique: true,
          _count: {
            select: { tickets: true },
          },
        },
        orderBy: { nomSousCategorie: "asc" },
      });

      res.json({ sousCategories });
    } catch (error) {
      console.error("Erreur récupération sous-catégories:", error);
      res.status(500).json({
        message: "Erreur lors de la récupération des sous-catégories",
      });
    }
  },

  // Créer une catégorie (Administrateur uniquement)
  async createCategory(req, res) {
    try {
      const { nomCategorie, description } = req.body;

      // Vérifier l'unicité du nom
      const existingCategory = await prisma.categorie.findFirst({
        where: {
          nomCategorie,
          isDeleted: false,
        },
      });

      if (existingCategory) {
        return res.status(409).json({
          message: "Une catégorie avec ce nom existe déjà",
        });
      }

      const category = await prisma.categorie.create({
        data: {
          nomCategorie,
          description,
        },
        include: {
          _count: {
            select: { tickets: true },
          },
        },
      });

      res.status(201).json({
        message: "Catégorie créée avec succès",
        category,
      });
    } catch (error) {
      console.error("Erreur création catégorie:", error);
      res.status(500).json({
        message: "Erreur lors de la création de la catégorie",
      });
    }
  },

  // Créer une sous-catégorie (Administrateur uniquement)
  async createSubCategory(req, res) {
    try {
      const {
        idCategorie,
        nomSousCategorie,
        description,
        solutionType,
        idDeptInformatique,
      } = req.body;

      if (!idCategorie || isNaN(idCategorie)) {
        return res.status(400).json({ message: "idCategorie invalide" });
      }
      if (!idDeptInformatique || isNaN(idDeptInformatique)) {
        return res.status(400).json({ message: "idDeptInformatique invalide" });
      }

      const categoryId = parseInt(idCategorie, 10);
      const departmentId = parseInt(idDeptInformatique, 10);
      // Vérifier que la catégorie existe
      const existingCategory = await prisma.categorie.findFirst({
        where: {
          id: categoryId,
          isDeleted: false,
        },
      });

      if (!existingCategory) {
        return res.status(404).json({ message: "Catégorie non trouvée" });
      }

      // Vérifier que le département informatique existe
      const existingDepartment = await prisma.departementInformatique.findFirst(
        {
          where: {
            id: departmentId,
            isDeleted: false,
          },
        }
      );

      if (!existingDepartment) {
        return res
          .status(404)
          .json({ message: "Département informatique non trouvé" });
      }

      // Vérifier l'unicité du nom dans la catégorie
      const existingSubCategory = await prisma.sousCategorie.findFirst({
        where: {
          idCategorie: categoryId,
          nomSousCategorie,
          isDeleted: false,
        },
      });

      if (existingSubCategory) {
        return res.status(409).json({
          message:
            "Une sous-catégorie avec ce nom existe déjà dans cette catégorie",
        });
      }

      const subCategory = await prisma.sousCategorie.create({
        data: {
          nomSousCategorie,
          description,
          solutionType,
          idCategorie: categoryId,
          idDeptInformatique: departmentId,
        },
        include: {
          categorie: true,
          departementInformatique: true,
        },
      });

      res.status(201).json({
        message: "Sous-catégorie créée avec succès",
        subCategory,
      });
    } catch (error) {
      console.error("Erreur création sous-catégorie:", error);
      res.status(500).json({
        message: "Erreur lors de la création de la sous-catégorie",
      });
    }
  },

  // Mettre à jour une catégorie (Administrateur uniquement)
  async updateCategory(req, res) {
    try {
      const { categoryId } = req.params;
      const { nomCategorie, description } = req.body;

      const existingCategory = await prisma.categorie.findFirst({
        where: {
          id: parseInt(categoryId),
          isDeleted: false,
        },
      });

      if (!existingCategory) {
        return res.status(404).json({ message: "Catégorie non trouvée" });
      }

      // Vérifier l'unicité du nom si modifié
      if (nomCategorie !== existingCategory.nomCategorie) {
        const duplicateCategory = await prisma.categorie.findFirst({
          where: {
            nomCategorie,
            isDeleted: false,
            NOT: { id: parseInt(categoryId) },
          },
        });

        if (duplicateCategory) {
          return res.status(409).json({
            message: "Une catégorie avec ce nom existe déjà",
          });
        }
      }

      const category = await prisma.categorie.update({
        where: { id: parseInt(categoryId) },
        data: {
          nomCategorie,
          description,
        },
        include: {
          _count: {
            select: { tickets: true },
          },
        },
      });

      res.json({
        message: "Catégorie mise à jour avec succès",
        category,
      });
    } catch (error) {
      console.error("Erreur mise à jour catégorie:", error);
      res.status(500).json({
        message: "Erreur lors de la mise à jour de la catégorie",
      });
    }
  },

  // Mettre à jour une sous-catégorie (Administrateur uniquement)
  async updateSubCategory(req, res) {
    try {
      const { subCategoryId } = req.params;
      const {
        nomSousCategorie,
        description,
        solutionType,
        idDeptInformatique,
      } = req.body;

      const existingSubCategory = await prisma.sousCategorie.findFirst({
        where: {
          id: parseInt(subCategoryId),
          isDeleted: false,
        },
      });

      if (!existingSubCategory) {
        return res.status(404).json({ message: "Sous-catégorie non trouvée" });
      }

      // Vérifier que le département informatique existe si modifié
      if (
        idDeptInformatique &&
        idDeptInformatique !== existingSubCategory.idDeptInformatique
      ) {
        const existingDepartment =
          await prisma.departementInformatique.findFirst({
            where: {
              id: parseInt(idDeptInformatique),
              isDeleted: false,
            },
          });

        if (!existingDepartment) {
          return res
            .status(404)
            .json({ message: "Département informatique non trouvé" });
        }
      }

      // Vérifier l'unicité du nom si modifié
      if (nomSousCategorie !== existingSubCategory.nomSousCategorie) {
        const duplicateSubCategory = await prisma.sousCategorie.findFirst({
          where: {
            idCategorie: existingSubCategory.idCategorie,
            nomSousCategorie,
            isDeleted: false,
            NOT: { id: parseInt(subCategoryId) },
          },
        });

        if (duplicateSubCategory) {
          return res.status(409).json({
            message:
              "Une sous-catégorie avec ce nom existe déjà dans cette catégorie",
          });
        }
      }

      const subCategory = await prisma.sousCategorie.update({
        where: { id: parseInt(subCategoryId) },
        data: {
          nomSousCategorie,
          description,
          solutionType,
          idDeptInformatique: idDeptInformatique
            ? parseInt(idDeptInformatique)
            : existingSubCategory.idDeptInformatique,
        },
        include: {
          categorie: true,
          departementInformatique: true,
        },
      });

      res.json({
        message: "Sous-catégorie mise à jour avec succès",
        subCategory,
      });
    } catch (error) {
      console.error("Erreur mise à jour sous-catégorie:", error);
      res.status(500).json({
        message: "Erreur lors de la mise à jour de la sous-catégorie",
      });
    }
  },

  // Supprimer logiquement une catégorie (Administrateur uniquement)
  async deleteCategory(req, res) {
    try {
      const { categoryId } = req.params;

      const category = await prisma.categorie.findFirst({
        where: {
          id: parseInt(categoryId),
          isDeleted: false,
        },
        include: {
          sousCategories: true,
        },
      });

      if (!category) {
        return res.status(404).json({ message: "Catégorie non trouvée" });
      }

      // Supprimer logiquement toutes les sous-catégories liées
      await prisma.sousCategorie.updateMany({
        where: {
          idCategorie: parseInt(categoryId),
          isDeleted: false,
        },
        data: { isDeleted: true },
      });

      // Supprimer logiquement la catégorie
      await prisma.categorie.update({
        where: { id: parseInt(categoryId) },
        data: { isDeleted: true },
      });

      res.json({
        message: "Catégorie et ses sous-catégories supprimées avec succès",
      });
    } catch (error) {
      console.error("Erreur suppression catégorie:", error);
      res.status(500).json({
        message: "Erreur lors de la suppression de la catégorie",
      });
    }
  },

  // Supprimer logiquement une sous-catégorie (Administrateur uniquement)
  async deleteSubCategory(req, res) {
    try {
      const { subCategoryId } = req.params;

      const subCategory = await prisma.sousCategorie.findFirst({
        where: {
          id: parseInt(subCategoryId),
          isDeleted: false,
        },
      });

      if (!subCategory) {
        return res.status(404).json({ message: "Sous-catégorie non trouvée" });
      }

      await prisma.sousCategorie.update({
        where: { id: parseInt(subCategoryId) },
        data: { isDeleted: true },
      });

      res.json({
        message: "Sous-catégorie supprimée avec succès",
      });
    } catch (error) {
      console.error("Erreur suppression sous-catégorie:", error);
      res.status(500).json({
        message: "Erreur lors de la suppression de la sous-catégorie",
      });
    }
  },

  // Mettre à jour les solutions d'une sous-catégorie (Administrateur uniquement)
  async updateSubCategorySolutions(req, res) {
    try {
      const { subCategoryId } = req.params;
      const { solutionType } = req.body;

      const subCategory = await prisma.sousCategorie.findFirst({
        where: {
          id: parseInt(subCategoryId),
          isDeleted: false,
        },
      });

      if (!subCategory) {
        return res.status(404).json({ message: "Sous-catégorie non trouvée" });
      }

      const updatedSubCategory = await prisma.sousCategorie.update({
        where: { id: parseInt(subCategoryId) },
        data: { solutionType },
        include: {
          categorie: true,
          departementInformatique: true,
        },
      });

      res.json({
        message: "Solutions mises à jour avec succès",
        subCategory: updatedSubCategory,
      });
    } catch (error) {
      console.error("Erreur mise à jour solutions:", error);
      res.status(500).json({
        message: "Erreur lors de la mise à jour des solutions",
      });
    }
  },
};

module.exports = categoryController;
