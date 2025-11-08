const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../config/database");
const validators = require("../utils/validators");

const authController = {
  // Connexion
  async login(req, res) {
    try {
      const { email, motDePasse } = req.body;

      if (!email || !motDePasse) {
        return res.status(400).json({
          message: "Email et mot de passe requis",
        });
      }

      const user = await prisma.utilisateur.findUnique({
        where: {
          email,
          actif: true,
        },
        include: {
          directionEntreprise: true,
          departementInformatique: true,
        },
      });

      if (!user || !user.directionEntreprise) {
        return res.status(401).json({
          message: "Identifiants incorrects",
        });
      }

      const isValidPassword = await bcrypt.compare(motDePasse, user.motDePasse);
      if (!isValidPassword) {
        return res.status(401).json({
          message: "Identifiants incorrects",
        });
      }

      const token = jwt.sign(
        { userId: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE }
      );

      // Ne pas retourner le mot de passe
      const { motDePasse: _, ...userWithoutPassword } = user;

      res.json({
        message: "Connexion réussie",
        token,
        user: userWithoutPassword,
      });
    } catch (error) {
      console.error("Erreur login:", error);
      res.status(500).json({
        message: "Erreur lors de la connexion",
      });
    }
  },

  // Inscription (pour les admins seulement)
  async register(req, res) {
    try {
      const {
        nom,
        prenom,
        email,
        motDePasse,
        role,
        numeroPoste,
        numeroTelephone,
        etage,
        idDirEntreprise,
        idDeptInformatique,
      } = req.body;

      // Vérifier si l'email existe déjà
      const existingUser = await prisma.utilisateur.findUnique({
        where: { email },
      });

      if (existingUser) {
        return res.status(409).json({
          message: "Un utilisateur avec cet email existe déjà",
        });
      }

      // Vérifier que la direction existe et n'est pas supprimée
      const validDirection = await prisma.directionEntreprise.findFirst({
        where: {
          id: parseInt(idDirEntreprise),
          isDeleted: false,
        },
      });

      if (!validDirection) {
        return res.status(400).json({
          message: "Direction d'entreprise invalide ou supprimée",
        });
      }

      // Vérifier le département informatique si spécifié
      if (idDeptInformatique) {
        const validDepartment = await prisma.departementInformatique.findFirst({
          where: {
            id: parseInt(idDeptInformatique),
            isDeleted: false,
          },
        });

        if (!validDepartment) {
          return res.status(400).json({
            message: "Département informatique invalide ou supprimé",
          });
        }
      }

      // Validation des rôles et départements
      if (
        ["ADMINISTRATEUR", "UTILISATEUR_PRIVILEGIE", "INTERVENANT"].includes(
          role
        ) &&
        !idDeptInformatique
      ) {
        return res.status(400).json({
          message:
            "L'administrateur, les utilisateurs privilégiés et intervenants doivent être rattachés à un département informatique",
        });
      }

      // Vérifier la logique direction informatique / département informatique
      const directionInformatique = await prisma.directionEntreprise.findFirst({
        where: {
          nomDirection: {
            contains: "Direction Informatique",
          },
          isDeleted: false,
        },
      });

      if (
        idDeptInformatique && // L'utilisateur appartient à un dept informatique
        idDirEntreprise !== directionInformatique?.id // Mais n'appartient pas à la direction informatique
      ) {
        return res.status(403).json({
          message:
            "Un utilisateur appartenant à un département informatique doit être rattaché à la 'Direction Informatique'",
        });
      }

      if (
        !idDeptInformatique &&
        idDirEntreprise === directionInformatique?.id
      ) {
        return res.status(403).json({
          message:
            "Un utilisateur appartenant à la 'Direction Informatique' doit appartenir à un département informatique",
        });
      }

      // Hash du mot de passe
      const hashedPassword = await bcrypt.hash(motDePasse, 12);

      const newUser = await prisma.utilisateur.create({
        data: {
          nom,
          prenom,
          email,
          motDePasse: hashedPassword,
          role,
          numeroPoste,
          numeroTelephone,
          etage,
          idDirEntreprise: parseInt(idDirEntreprise),
          idDeptInformatique: idDeptInformatique
            ? parseInt(idDeptInformatique)
            : null,
        },
        include: {
          directionEntreprise: true,
          departementInformatique: true,
        },
      });

      const { motDePasse: _, ...userWithoutPassword } = newUser;

      res.status(201).json({
        message: "Utilisateur créé avec succès",
        user: userWithoutPassword,
      });
    } catch (error) {
      console.error("Erreur inscription:", error);
      res.status(500).json({
        message: "Erreur lors de l'inscription",
      });
    }
  },

  // Profil utilisateur
  async getProfile(req, res) {
    try {
      const user = await prisma.utilisateur.findUnique({
        where: {
          id: req.user.id,
          actif: true,
        },
        include: {
          directionEntreprise: true,
          departementInformatique: true,
        },
      });

      if (!user) {
        return res.status(404).json({
          message: "Utilisateur non trouvé",
        });
      }

      const { motDePasse: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error) {
      console.error("Erreur profil:", error);
      res.status(500).json({
        message: "Erreur lors de la récupération du profil",
      });
    }
  },

  // Mise à jour du profil
  async updateProfile(req, res) {
    try {
      const { nom, prenom, email, numeroPoste, numeroTelephone, etage } =
        req.body;
      const userId = req.user.id;

      // Validation des données
      const errors = [];

      if (!nom || nom.trim().length < 2) {
        errors.push("Le nom doit contenir au moins 2 caractères");
      }

      if (!prenom || prenom.trim().length < 2) {
        errors.push("Le prénom doit contenir au moins 2 caractères");
      }

      if (!email || !validators.isValidEmail(email)) {
        errors.push("Email invalide");
      }

      if (numeroTelephone && !validators.isValidPhoneNumber(numeroTelephone)) {
        errors.push(
          "Le numéro de téléphone doit contenir exactement 4 chiffres"
        );
      }

      if (numeroPoste && !validators.isValidPostNumber(numeroPoste)) {
        errors.push("Numéro de poste invalide");
      }

      if (
        etage !== null &&
        etage !== undefined &&
        !validators.isValidFloor(parseInt(etage))
      ) {
        errors.push("L'étage doit être un nombre entier positif");
      }

      if (errors.length > 0) {
        return res.status(400).json({
          message: "Données invalides",
          errors,
        });
      }

      // Vérifier que l'email n'est pas déjà utilisé par un autre utilisateur
      const existingUser = await prisma.utilisateur.findFirst({
        where: {
          email,
          NOT: { id: userId },
        },
      });

      if (existingUser) {
        return res.status(409).json({
          message: "Cet email est déjà utilisé par un autre utilisateur",
        });
      }

      // Mettre à jour l'utilisateur
      const updatedUser = await prisma.utilisateur.update({
        where: { id: userId },
        data: {
          nom: nom.trim(),
          prenom: prenom.trim(),
          email: email.toLowerCase().trim(),
          numeroPoste,
          numeroTelephone,
          etage: etage ? parseInt(etage) : null,
        },
        include: {
          directionEntreprise: true,
          departementInformatique: true,
        },
      });

      const { motDePasse: _, ...userWithoutPassword } = updatedUser;

      res.json({
        message: "Profil mis à jour avec succès",
        user: userWithoutPassword,
      });
    } catch (error) {
      console.error("Erreur mise à jour profil:", error);
      res.status(500).json({
        message: "Erreur lors de la mise à jour du profil",
      });
    }
  },

  // Changement de mot de passe
  async changePassword(req, res) {
    try {
      const { currentPassword, newPassword } = req.body;
      const userId = req.user.id;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({
          message: "Mot de passe actuel et nouveau mot de passe requis",
        });
      }

      if (!validators.isValidPassword(newPassword)) {
        return res.status(400).json({
          message:
            "Le nouveau mot de passe doit contenir au moins 6 caractères",
        });
      }

      // Récupérer l'utilisateur actuel
      const user = await prisma.utilisateur.findUnique({
        where: { id: userId },
      });

      if (!user) {
        return res.status(404).json({
          message: "Utilisateur non trouvé",
        });
      }

      // Vérifier le mot de passe actuel
      const isCurrentPasswordValid = await bcrypt.compare(
        currentPassword,
        user.motDePasse
      );
      if (!isCurrentPasswordValid) {
        return res.status(401).json({
          message: "Mot de passe actuel incorrect",
        });
      }

      // Hash du nouveau mot de passe
      const hashedNewPassword = await bcrypt.hash(newPassword, 12);

      // Mettre à jour le mot de passe
      await prisma.utilisateur.update({
        where: { id: userId },
        data: {
          motDePasse: hashedNewPassword,
        },
      });

      res.json({
        message: "Mot de passe modifié avec succès",
      });
    } catch (error) {
      console.error("Erreur changement mot de passe:", error);
      res.status(500).json({
        message: "Erreur lors du changement de mot de passe",
      });
    }
  },
};

module.exports = authController;
