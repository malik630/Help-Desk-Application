const express = require("express");
const categoryController = require("../controllers/categoryController");
const { auth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.use(auth);

// Routes de consultation (tous les utilisateurs authentifiés)
router.get("/", categoryController.getCategories);
router.get("/:categoryId/sub-categories", categoryController.getSubCategories);

// Routes d'administration (Administrateur uniquement)
router.post(
  "/",
  requireRole("ADMINISTRATEUR"),
  categoryController.createCategory
);

router.put(
  "/:categoryId",
  requireRole("ADMINISTRATEUR"),
  categoryController.updateCategory
);

router.delete(
  "/:categoryId",
  requireRole("ADMINISTRATEUR"),
  categoryController.deleteCategory
);

router.post(
  "/sub-categories",
  requireRole("ADMINISTRATEUR"),
  categoryController.createSubCategory
);

router.put(
  "/sub-categories/:subCategoryId",
  requireRole("ADMINISTRATEUR"),
  categoryController.updateSubCategory
);

router.delete(
  "/sub-categories/:subCategoryId",
  requireRole("ADMINISTRATEUR"),
  categoryController.deleteSubCategory
);

router.put(
  "/sub-categories/:subCategoryId/solutions",
  requireRole("ADMINISTRATEUR"),
  categoryController.updateSubCategorySolutions
);

module.exports = router;
