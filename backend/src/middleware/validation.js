const validators = require("../utils/validators");

const validation = {
  // Validation création utilisateur
  validateUserCreation(req, res, next) {
    const {
      nom,
      prenom,
      email,
      motDePasse,
      role,
      numeroTelephone,
      numeroPoste,
      etage,
    } = req.body;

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

    if (!validators.isValidPassword(motDePasse)) {
      errors.push("Le mot de passe doit contenir au moins 6 caractères");
    }

    if (!validators.isValidRole(role)) {
      errors.push("Rôle invalide");
    }

    if (numeroTelephone && !validators.isValidPhoneNumber(numeroTelephone)) {
      errors.push("Le numéro de téléphone doit contenir exactement 4 chiffres");
    }

    if (numeroPoste && !validators.isValidPostNumber(numeroPoste)) {
      errors.push("Numéro de poste invalide");
    }

    if (!validators.isValidFloor(etage)) {
      errors.push("L'étage doit être un nombre entier positif");
    }

    if (errors.length > 0) {
      return res.status(400).json({
        message: "Données invalides",
        errors,
      });
    }

    next();
  },

  // Validation création ticket
  validateTicketCreation(req, res, next) {
    const { titre, description, priorite } = req.body;

    const errors = [];

    if (!titre || titre.trim().length < 5) {
      errors.push("Le titre doit contenir au moins 5 caractères");
    }

    if (!description || description.trim().length < 10) {
      errors.push("La description doit contenir au moins 10 caractères");
    }

    if (priorite && !validators.isValidPriority(priorite)) {
      errors.push("Priorité invalide");
    }

    if (errors.length > 0) {
      return res.status(400).json({
        message: "Données invalides",
        errors,
      });
    }

    next();
  },

  // Validation évaluation
  validateEvaluation(req, res, next) {
    const { note, rapiditeIntervention, qualiteSolution, courtoisie } =
      req.body;

    const errors = [];

    if (!validators.isValidRating(note)) {
      errors.push("La note générale doit être un entier entre 1 et 5");
    }

    if (
      rapiditeIntervention &&
      !validators.isValidRating(rapiditeIntervention)
    ) {
      errors.push("La note de rapidité doit être un entier entre 1 et 5");
    }

    if (qualiteSolution && !validators.isValidRating(qualiteSolution)) {
      errors.push("La note de qualité doit être un entier entre 1 et 5");
    }

    if (courtoisie && !validators.isValidRating(courtoisie)) {
      errors.push("La note de courtoisie doit être un entier entre 1 et 5");
    }

    if (errors.length > 0) {
      return res.status(400).json({
        message: "Données invalides",
        errors,
      });
    }

    next();
  },
};

module.exports = validation;
