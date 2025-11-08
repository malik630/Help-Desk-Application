const formatters = {
  // Formater le nom complet
  formatFullName(nom, prenom) {
    return `${prenom} ${nom}`;
  },

  // Formater la date
  formatDate(date) {
    if (!date) return null;
    return new Date(date).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  },

  // Formater la durée en minutes
  formatDuration(minutes) {
    if (!minutes) return "0 min";

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (hours > 0) {
      return `${hours}h ${remainingMinutes}min`;
    }
    return `${remainingMinutes}min`;
  },

  // Formater le statut en français
  formatStatus(status) {
    const statusMap = {
      OUVERT: "Ouvert",
      EN_COURS: "En cours",
      EN_ATTENTE: "En attente",
      FERME: "Fermé",
    };
    return statusMap[status] || status;
  },

  // Formater la priorité en français
  formatPriority(priority) {
    const priorityMap = {
      BASSE: "Basse",
      NORMALE: "Normale",
      HAUTE: "Haute",
      URGENTE: "Urgente",
    };
    return priorityMap[priority] || priority;
  },

  // Formater le rôle en français
  formatRole(role) {
    const roleMap = {
      UTILISATEUR: "Utilisateur",
      UTILISATEUR_PRIVILEGIE: "Utilisateur privilégié",
      ADMINISTRATEUR: "Administrateur",
      INTERVENANT: "Intervenant",
    };
    return roleMap[role] || role;
  },

  // Générer un numéro de ticket
  generateTicketNumber() {
    const year = new Date().getFullYear();
    const timestamp = Date.now().toString().slice(-6);
    return `TK-${year}-${timestamp}`;
  },

  // Calculer le temps de résolution
  calculateResolutionTime(dateCreation, dateFermeture) {
    if (!dateCreation || !dateFermeture) return null;

    const diff = new Date(dateFermeture) - new Date(dateCreation);
    return Math.floor(diff / (1000 * 60)); // en minutes
  },

  // Formater les statistiques d'évaluation
  formatEvaluationStats(evaluations) {
    if (!evaluations || evaluations.length === 0) {
      return {
        count: 0,
        average: 0,
        breakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      };
    }

    const totalNote = evaluations.reduce((sum, e) => sum + e.note, 0);
    const averageNote = totalNote / evaluations.length;

    const totalRapidite = evaluations.reduce(
      (sum, e) => sum + e.rapiditeIntervention,
      0
    );

    const averageRapidite = totalRapidite / evaluations.length;

    const totalCourtoisie = evaluations.reduce(
      (sum, e) => sum + e.courtoisie,
      0
    );
    const averageCourtoisie = totalCourtoisie / evaluations.length;

    const totalQualite = evaluations.reduce(
      (sum, e) => sum + e.qualiteSolution,
      0
    );
    const averageQualite = totalQualite / evaluations.length;

    const breakdown = evaluations.reduce((acc, e) => {
      acc[e.note] = (acc[e.note] || 0) + 1;
      return acc;
    }, {});

    return {
      count: evaluations.length,
      averageNote: averageNote,
      averageRapidite: averageRapidite,
      averageCourtoisie: averageCourtoisie,
      averageQualite: averageQualite,
      breakdown,
    };
  },
};

module.exports = formatters;
