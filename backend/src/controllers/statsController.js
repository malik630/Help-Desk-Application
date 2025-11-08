const prisma = require("../config/database");
const formatters = require("../utils/formatters");

const statsController = {
  // Tableau de bord général
  async getDashboard(req, res) {
    try {
      let whereClause = {};

      // Filtrer selon le rôle
      if (req.user.role === "UTILISATEUR_PRIVILEGIE") {
        whereClause = {
          OR: [
            { idUtilisateurCreateur: req.user.id },
            { idUtilisateurPrivilegie: req.user.id },
            {
              sousCategorie: {
                idDeptInformatique: req.user.idDeptInformatique,
                isDeleted: false,
              },
            },
          ],
        };
      } else if (req.user.role === "INTERVENANT") {
        whereClause = {
          OR: [
            { idUtilisateurCreateur: req.user.id },
            { idIntervenantActuel: req.user.id },
          ],
        };
      } else if (req.user.role === "UTILISATEUR") {
        whereClause.idUtilisateurCreateur = req.user.id;
      }

      const [
        totalTickets,
        ticketsOuverts,
        ticketsEnCours,
        ticketsEnAttente,
        ticketsFermes,
        ticketsUrgents,
      ] = await Promise.all([
        prisma.ticket.count({ where: whereClause }),
        prisma.ticket.count({ where: { ...whereClause, statut: "OUVERT" } }),
        prisma.ticket.count({ where: { ...whereClause, statut: "EN_COURS" } }),
        prisma.ticket.count({
          where: { ...whereClause, statut: "EN_ATTENTE" },
        }),
        prisma.ticket.count({ where: { ...whereClause, statut: "FERME" } }),
        prisma.ticket.count({ where: { ...whereClause, priorite: "URGENTE" } }),
      ]);

      // Tickets récents
      const ticketsRecents = await prisma.ticket.findMany({
        where: whereClause,
        take: 5,
        orderBy: { dateCreation: "desc" },
        include: {
          utilisateurCreateur: {
            select: { nom: true, prenom: true },
          },
          intervenantActuel: {
            select: { nom: true, prenom: true },
          },
          categorie: {
            select: { nomCategorie: true, isDeleted: true },
          },
          sousCategorie: {
            select: { nomSousCategorie: true, isDeleted: true },
          },
        },
      });

      const filteredTicketsRecents = ticketsRecents.map((ticket) => ({
        ...ticket,
        categorie: ticket.categorie?.isDeleted ? null : ticket.categorie,
        sousCategorie: ticket.sousCategorie?.isDeleted
          ? null
          : ticket.sousCategorie,
      }));

      // Évolution des tickets sur les 6 derniers mois
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

      const ticketsParMois = await prisma.ticket.findMany({
        where: {
          ...whereClause,
          dateCreation: { gte: sixMonthsAgo },
        },
        select: {
          dateCreation: true,
          statut: true,
        },
      });

      const evolutionTickets = {};
      for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const moisKey = date.toISOString().slice(0, 7);
        const moisLabel = date.toLocaleDateString("fr-FR", {
          month: "short",
          year: "numeric",
        });
        evolutionTickets[moisKey] = {
          mois: moisLabel,
          total: 0,
          ouverts: 0,
          fermes: 0,
        };
      }

      ticketsParMois.forEach((ticket) => {
        const moisKey = ticket.dateCreation.toISOString().slice(0, 7);
        if (evolutionTickets[moisKey]) {
          evolutionTickets[moisKey].total++;
          if (ticket.statut === "OUVERT") evolutionTickets[moisKey].ouverts++;
          if (ticket.statut === "FERME") evolutionTickets[moisKey].fermes++;
        }
      });

      // **TEMPS D'INTERVENTION RÉEL basé sur la table intervention**
      // Récupérer tous les tickets fermés avec leurs interventions
      const ticketsAvecInterventions = await prisma.ticket.findMany({
        where: {
          ...whereClause,
          statut: "FERME",
        },
        select: {
          id: true,
          categorie: {
            select: { id: true, nomCategorie: true, isDeleted: true },
          },
          sousCategorie: {
            select: { id: true, nomSousCategorie: true, isDeleted: true },
          },
          interventions: {
            select: {
              tempsPasse: true, // En minutes
            },
          },
        },
      });

      // Calculer les temps moyens par catégorie et sous-catégorie
      const tempsParCategorie = {};
      const tempsParSousCategorie = {};
      let totalTempsGlobal = 0;
      let totalTicketsAvecTemps = 0;

      ticketsAvecInterventions.forEach((ticket) => {
        // Somme des temps passés pour ce ticket (en minutes)
        const tempsTicket = ticket.interventions.reduce(
          (sum, intervention) => sum + (intervention.tempsPasse || 0),
          0
        );

        if (tempsTicket > 0) {
          totalTempsGlobal += tempsTicket;
          totalTicketsAvecTemps++;

          // Par catégorie
          if (ticket.categorie && !ticket.categorie.isDeleted) {
            if (!tempsParCategorie[ticket.categorie.id]) {
              tempsParCategorie[ticket.categorie.id] = {
                nom: ticket.categorie.nomCategorie,
                totalTemps: 0,
                count: 0,
              };
            }
            tempsParCategorie[ticket.categorie.id].totalTemps += tempsTicket;
            tempsParCategorie[ticket.categorie.id].count++;
          }

          // Par sous-catégorie
          if (ticket.sousCategorie && !ticket.sousCategorie.isDeleted) {
            if (!tempsParSousCategorie[ticket.sousCategorie.id]) {
              tempsParSousCategorie[ticket.sousCategorie.id] = {
                nom: ticket.sousCategorie.nomSousCategorie,
                totalTemps: 0,
                count: 0,
              };
            }
            tempsParSousCategorie[ticket.sousCategorie.id].totalTemps +=
              tempsTicket;
            tempsParSousCategorie[ticket.sousCategorie.id].count++;
          }
        }
      });

      // Temps moyen global en minutes, converti en heures
      const tempsResolutionMoyenGlobal =
        totalTicketsAvecTemps > 0
          ? totalTempsGlobal / totalTicketsAvecTemps / 60 // Conversion minutes -> heures
          : 0;

      // Top 5 catégories par nombre de tickets
      const tempsResolutionParCategorie = Object.values(tempsParCategorie)
        .map((cat) => ({
          nom: cat.nom,
          tempsMoyen: Math.round((cat.totalTemps / cat.count / 60) * 10) / 10, // Minutes -> Heures
          nombreTickets: cat.count,
        }))
        .sort((a, b) => b.nombreTickets - a.nombreTickets)
        .slice(0, 5);

      // Top 5 sous-catégories par nombre de tickets
      const tempsResolutionParSousCategorie = Object.values(
        tempsParSousCategorie
      )
        .map((sc) => ({
          nom: sc.nom,
          tempsMoyen: Math.round((sc.totalTemps / sc.count / 60) * 10) / 10, // Minutes -> Heures
          nombreTickets: sc.count,
        }))
        .sort((a, b) => b.nombreTickets - a.nombreTickets)
        .slice(0, 5);

      // Répartition par priorité
      const [prioriteUrgente, prioriteHaute, prioriteMoyenne, prioriteBasse] =
        await Promise.all([
          prisma.ticket.count({
            where: { ...whereClause, priorite: "URGENTE" },
          }),
          prisma.ticket.count({ where: { ...whereClause, priorite: "HAUTE" } }),
          prisma.ticket.count({
            where: { ...whereClause, priorite: "NORMALE" },
          }),
          prisma.ticket.count({ where: { ...whereClause, priorite: "BASSE" } }),
        ]);

      // Top 5 des catégories les plus utilisées
      const ticketsAvecCategorie = await prisma.ticket.findMany({
        where: whereClause,
        select: {
          categorie: {
            select: { id: true, nomCategorie: true, isDeleted: true },
          },
        },
      });

      const categoriesCount = {};
      ticketsAvecCategorie.forEach((ticket) => {
        if (ticket.categorie && !ticket.categorie.isDeleted) {
          if (!categoriesCount[ticket.categorie.id]) {
            categoriesCount[ticket.categorie.id] = {
              nom: ticket.categorie.nomCategorie,
              count: 0,
            };
          }
          categoriesCount[ticket.categorie.id].count++;
        }
      });

      const topCategories = Object.values(categoriesCount)
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)
        .map((cat) => ({
          nom: cat.nom,
          totalTickets: cat.count,
        }));

      res.json({
        summary: {
          totalTickets,
          ticketsOuverts,
          ticketsEnCours,
          ticketsEnAttente,
          ticketsFermes,
          ticketsUrgents,
          tempsResolutionMoyen:
            Math.round(tempsResolutionMoyenGlobal * 10) / 10,
        },
        repartitionPriorite: {
          urgente: prioriteUrgente,
          haute: prioriteHaute,
          moyenne: prioriteMoyenne,
          basse: prioriteBasse,
        },
        evolutionTickets: Object.values(evolutionTickets),
        tempsResolutionParCategorie,
        tempsResolutionParSousCategorie,
        topCategories,
        ticketsRecents: filteredTicketsRecents,
      });
    } catch (error) {
      console.error("Erreur dashboard:", error);
      res.status(500).json({
        message: "Erreur lors de la récupération des statistiques",
      });
    }
  },

  // Statistiques par département IT
  async getDepartmentStats(req, res) {
    try {
      const departmentId = req.params.departmentId
        ? parseInt(req.params.departmentId)
        : req.user.idDeptInformatique;

      if (!departmentId) {
        return res.status(400).json({
          message: "ID du département requis",
        });
      }

      const department = await prisma.departementInformatique.findFirst({
        where: {
          id: departmentId,
          isDeleted: false,
        },
        include: {
          sousCategories: {
            where: { isDeleted: false },
            include: {
              categorie: {
                select: { nomCategorie: true, isDeleted: true },
              },
              _count: {
                select: { tickets: true },
              },
            },
          },
          utilisateurs: {
            where: {
              role: "INTERVENANT",
              actif: true,
            },
            include: {
              _count: {
                select: {
                  ticketsIntervention: {
                    where: {
                      statut: { in: ["EN_COURS", "EN_ATTENTE"] },
                    },
                  },
                  interventions: true,
                },
              },
            },
          },
        },
      });

      if (!department) {
        return res.status(404).json({
          message: "Département non trouvé",
        });
      }

      department.sousCategories = department.sousCategories.map((sc) => ({
        ...sc,
        categorie: sc.categorie?.isDeleted ? null : sc.categorie,
      }));

      const evaluations = await prisma.evaluation.findMany({
        where: {
          intervenant: {
            idDeptInformatique: departmentId,
            actif: true,
          },
        },
      });

      const evaluationStats = formatters.formatEvaluationStats(evaluations);

      const dateDebut = new Date();
      dateDebut.setMonth(dateDebut.getMonth() - 12);

      const ticketsParMois = await prisma.ticket.findMany({
        where: {
          sousCategorie: {
            idDeptInformatique: departmentId,
            isDeleted: false,
          },
          dateCreation: {
            gte: dateDebut,
          },
        },
        select: {
          dateCreation: true,
          statut: true,
        },
      });

      const statsParMois = {};
      ticketsParMois.forEach((ticket) => {
        const mois = ticket.dateCreation.toISOString().slice(0, 7);
        if (!statsParMois[mois]) {
          statsParMois[mois] = { total: 0, ouverts: 0, fermes: 0 };
        }
        statsParMois[mois].total++;
        if (ticket.statut === "OUVERT") statsParMois[mois].ouverts++;
        if (ticket.statut === "FERME") statsParMois[mois].fermes++;
      });

      // Temps de résolution moyen basé sur les interventions
      const ticketsFermes = await prisma.ticket.findMany({
        where: {
          sousCategorie: {
            idDeptInformatique: departmentId,
            isDeleted: false,
          },
          statut: "FERME",
        },
        include: {
          interventions: {
            select: {
              tempsPasse: true,
            },
          },
        },
      });

      let totalTemps = 0;
      let countTicketsAvecTemps = 0;

      ticketsFermes.forEach((ticket) => {
        const tempsTicket = ticket.interventions.reduce(
          (sum, intervention) => sum + (intervention.tempsPasse || 0),
          0
        );
        if (tempsTicket > 0) {
          totalTemps += tempsTicket;
          countTicketsAvecTemps++;
        }
      });

      const tempsResolutionMoyen =
        countTicketsAvecTemps > 0
          ? totalTemps / countTicketsAvecTemps / 60 // Minutes -> Heures
          : 0;

      res.json({
        departement: department,
        evaluations: evaluationStats,
        statsParMois,
        tempsResolutionMoyen: Math.round(tempsResolutionMoyen * 10) / 10,
      });
    } catch (error) {
      console.error("Erreur stats département:", error);
      res.status(500).json({
        message:
          "Erreur lors de la récupération des statistiques du département",
      });
    }
  },

  // Statistiques globales (Administrateur uniquement)
  async getGlobalStats(req, res) {
    try {
      const [
        totalUtilisateurs,
        totalTickets,
        totalCategories,
        totalDepartements,
      ] = await Promise.all([
        prisma.utilisateur.count({ where: { actif: true } }),
        prisma.ticket.count(),
        prisma.categorie.count({ where: { isDeleted: false } }),
        prisma.departementInformatique.count({ where: { isDeleted: false } }),
      ]);

      const statsDepartements = await prisma.departementInformatique.findMany({
        where: { isDeleted: false },
        include: {
          _count: {
            select: {
              utilisateurs: {
                where: { actif: true },
              },
              sousCategories: {
                where: { isDeleted: false },
              },
            },
          },
          sousCategories: {
            where: { isDeleted: false },
            include: {
              _count: {
                select: { tickets: true },
              },
            },
          },
        },
      });

      const ticketsParDepartement = statsDepartements.map((dept) => ({
        id: dept.id,
        nom: dept.nomDepartement,
        totalTickets: dept.sousCategories.reduce(
          (acc, sc) => acc + sc._count.tickets,
          0
        ),
        totalUtilisateurs: dept._count.utilisateurs,
        totalSousCategories: dept._count.sousCategories,
      }));

      const topCategories = await prisma.categorie.findMany({
        where: { isDeleted: false },
        include: {
          _count: {
            select: { tickets: true },
          },
        },
        orderBy: {
          tickets: {
            _count: "desc",
          },
        },
        take: 5,
      });

      const dateDebut = new Date();
      dateDebut.setMonth(dateDebut.getMonth() - 12);

      const evolutionTickets = await prisma.ticket.groupBy({
        by: ["dateCreation"],
        where: {
          dateCreation: {
            gte: dateDebut,
          },
        },
        _count: true,
      });

      const performanceIntervenants = await prisma.utilisateur.findMany({
        where: {
          role: "INTERVENANT",
          actif: true,
        },
        include: {
          departementInformatique: {
            select: { nomDepartement: true },
          },
          _count: {
            select: {
              ticketsIntervention: {
                where: { statut: "FERME" },
              },
              evaluationsRecues: true,
            },
          },
        },
      });

      const evaluationsParIntervenant = await Promise.all(
        performanceIntervenants.map(async (intervenant) => {
          const evaluations = await prisma.evaluation.findMany({
            where: { idIntervenant: intervenant.id },
            select: { note: true },
          });

          const moyenneNote =
            evaluations.length > 0
              ? evaluations.reduce((acc, e) => acc + e.note, 0) /
                evaluations.length
              : 0;

          return {
            id: intervenant.id,
            nom: `${intervenant.prenom} ${intervenant.nom}`,
            departement:
              intervenant.departementInformatique?.nomDepartement || "N/A",
            ticketsFermes: intervenant._count.ticketsIntervention,
            totalEvaluations: intervenant._count.evaluationsRecues,
            moyenneNote: Math.round(moyenneNote * 10) / 10,
          };
        })
      );

      res.json({
        resume: {
          totalUtilisateurs,
          totalTickets,
          totalCategories,
          totalDepartements,
        },
        ticketsParDepartement,
        topCategories: topCategories.map((cat) => ({
          nom: cat.nomCategorie,
          totalTickets: cat._count.tickets,
        })),
        evolutionTickets,
        performanceIntervenants: evaluationsParIntervenant
          .sort((a, b) => b.moyenneNote - a.moyenneNote)
          .slice(0, 10),
      });
    } catch (error) {
      console.error("Erreur stats globales:", error);
      res.status(500).json({
        message: "Erreur lors de la récupération des statistiques globales",
      });
    }
  },

  // Rapport d'activité pour un utilisateur
  async getUserActivityReport(req, res) {
    try {
      const userId = req.params.userId
        ? parseInt(req.params.userId)
        : req.user.id;

      if (userId !== req.user.id && req.user.role !== "ADMINISTRATEUR") {
        return res.status(403).json({
          message: "Accès non autorisé",
        });
      }

      const user = await prisma.utilisateur.findFirst({
        where: {
          id: userId,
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

      const ticketsCrees = await prisma.ticket.count({
        where: { idUtilisateurCreateur: userId },
      });

      let statsIntervention = null;
      if (user.role === "INTERVENANT") {
        const [ticketsTraites, ticketsEnCours, evaluationsRecues] =
          await Promise.all([
            prisma.ticket.count({
              where: {
                idIntervenantActuel: userId,
                statut: "FERME",
              },
            }),
            prisma.ticket.count({
              where: {
                idIntervenantActuel: userId,
                statut: { in: ["EN_COURS", "EN_ATTENTE"] },
              },
            }),
            prisma.evaluation.findMany({
              where: { idIntervenant: userId },
              select: {
                note: true,
                rapiditeIntervention: true,
                qualiteSolution: true,
                courtoisie: true,
              },
            }),
          ]);

        const moyenneGlobale =
          evaluationsRecues.length > 0
            ? evaluationsRecues.reduce((acc, e) => acc + e.note, 0) /
              evaluationsRecues.length
            : 0;

        statsIntervention = {
          ticketsTraites,
          ticketsEnCours,
          totalEvaluations: evaluationsRecues.length,
          moyenneGlobale: Math.round(moyenneGlobale * 10) / 10,
          detailsEvaluations:
            formatters.formatEvaluationStats(evaluationsRecues),
        };
      }

      let statsGestion = null;
      if (user.role === "UTILISATEUR_PRIVILEGIE") {
        const [ticketsAdministres, ticketsEnAttente] = await Promise.all([
          prisma.ticket.count({
            where: { idUtilisateurPrivilegie: userId },
          }),
          prisma.ticket.count({
            where: {
              sousCategorie: {
                idDeptInformatique: user.idDeptInformatique,
                isDeleted: false,
              },
              statut: "OUVERT",
            },
          }),
        ]);

        statsGestion = {
          ticketsAdministres,
          ticketsEnAttente,
        };
      }

      res.json({
        utilisateur: {
          id: user.id,
          nom: `${user.prenom} ${user.nom}`,
          email: user.email,
          role: user.role,
          direction: user.directionEntreprise?.nomDirection,
          departement: user.departementInformatique?.nomDepartement,
        },
        activite: {
          ticketsCrees,
          statsIntervention,
          statsGestion,
        },
      });
    } catch (error) {
      console.error("Erreur rapport activité:", error);
      res.status(500).json({
        message: "Erreur lors de la génération du rapport d'activité",
      });
    }
  },
};

module.exports = statsController;
