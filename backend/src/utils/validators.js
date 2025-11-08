const validators = {
  // Validation email
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  // Validation mot de passe
  isValidPassword(password) {
    return password && password.length >= 6;
  },

  // Validation numéro de téléphone (4 chiffres)
  isValidPhoneNumber(phone) {
    if (!phone) return true; // Optionnel
    return /^\d{4}$/.test(phone);
  },

  // Validation numéro de poste
  isValidPostNumber(post) {
    if (!post) return true; // Optionnel
    return post.length <= 20;
  },

  // Validation étage
  isValidFloor(floor) {
    if (floor === null || floor === undefined) return true; // Optionnel
    return Number.isInteger(floor) && floor >= 0;
  },

  // Validation priorité
  isValidPriority(priority) {
    return ["BASSE", "NORMALE", "HAUTE", "URGENTE"].includes(priority);
  },

  // Validation statut
  isValidStatus(status) {
    return ["OUVERT", "EN_COURS", "EN_ATTENTE", "FERME"].includes(status);
  },

  // Validation rôle
  isValidRole(role) {
    return [
      "UTILISATEUR",
      "UTILISATEUR_PRIVILEGIE",
      "ADMINISTRATEUR",
      "INTERVENANT",
    ].includes(role);
  },

  // Validation note d'évaluation
  isValidRating(rating) {
    return Number.isInteger(rating) && rating >= 1 && rating <= 5;
  },
};

module.exports = validators;
