const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Début du seeding...");

  // ========================================
  // DONNÉES DÉJÀ MIGRÉES (COMMENTÉES)
  // ========================================

  /*
  // Départements d'entreprise (DÉJÀ MIGRÉS)
  const dirEntreprise = await prisma.directionEntreprise.createMany({
    data: [
      {
        nomDirection: "Direction des Ressources Humaines",
        description: "Gestion du personnel et des ressources humaines",
      },
      {
        nomDirection: "Direction Financière et Comptable",
        description: "Gestion financière et comptabilité",
      },
      {
        nomDirection: "Direction Commerciale",
        description: "Ventes et relations clients",
      },
      {
        nomDirection: "Direction de Production",
        description: "Fabrication et production",
      },
      {
        nomDirection: "Direction Informatique",
        description: "Services informatiques et techniques",
      },
      {
        nomDirection: "Direction Juridique",
        description: "Affaires juridiques et conformité",
      },
    ],
  });

  // Départements informatiques (DÉJÀ MIGRÉS)
  const deptIT = await prisma.departementInformatique.createMany({
    data: [
      {
        nomDepartement: "Département maintenance et ingénierie",
        specialite: "Maintenance hardware et ingénierie système",
      },
      {
        nomDepartement: "Département systèmes et exploitation",
        specialite: "Administration systèmes et exploitation",
      },
      {
        nomDepartement: "Département études et développement",
        specialite: "Développement logiciel et études techniques",
      },
      {
        nomDepartement: "Département réseaux et télécom",
        specialite: "Infrastructure réseau et télécommunications",
      },
      {
        nomDepartement: "Département cybersécurité",
        specialite: "Sécurité informatique et protection des données",
      },
    ],
  });

  // Utilisateur administrateur par défaut (DÉJÀ MIGRÉ)
  const hashedPassword = await bcrypt.hash("admin123", 12);
  const admin = await prisma.utilisateur.create({
    data: {
      nom: "Admin",
      prenom: "Système",
      email: "admin@helpdesk.com",
      motDePasse: hashedPassword,
      role: "ADMINISTRATEUR",
      numeroPoste: "001",
      numeroTelephone: "1234",
      etage: 1,
      idDirEntreprise: dirInfoId.id,
      idDeptInformatique: deptMaintenanceId.id,
    },
  });

  // Catégories pour maintenance (DÉJÀ MIGRÉES)
  await prisma.categorie.createMany({
    data: [
      {
        nomCategorie: "Problèmes matériel",
        description: "Pannes et dysfonctionnements hardware",
      },
      {
        nomCategorie: "Installation équipement",
        description: "Installation de nouveaux équipements",
      },
      {
        nomCategorie: "Problèmes système",
        description: "Dysfonctionnements des systèmes d'exploitation",
      },
    ],
  });
  */

  // ========================================
  // NOUVELLES DONNÉES À MIGRER
  // ========================================

  // 1. NOUVELLES DIRECTIONS D'ENTREPRISE
  await prisma.directionEntreprise.createMany({
    data: [
      {
        nomDirection: "Direction Marketing et Communication",
        description: "Marketing, publicité et communication externe",
        chefDirection: "Sophie Dubois",
        localisation: "Bâtiment A - 3ème étage",
      },
      {
        nomDirection: "Direction Recherche et Développement",
        description: "Innovation et développement de nouveaux produits",
        chefDirection: "Dr. Michel Laurent",
        localisation: "Bâtiment C - 2ème étage",
      },
      {
        nomDirection: "Direction Qualité et Conformité",
        description: "Assurance qualité et respect des normes",
        chefDirection: "Marie Leroy",
        localisation: "Bâtiment B - 1er étage",
      },
      {
        nomDirection: "Direction Logistique et Supply Chain",
        description:
          "Gestion des approvisionnements et de la chaîne logistique",
        chefDirection: "Thomas Martin",
        localisation: "Entrepôt principal",
      },
      {
        nomDirection: "Direction des Achats",
        description: "Gestion des achats et relations fournisseurs",
        chefDirection: "Catherine Moreau",
        localisation: "Bâtiment A - 2ème étage",
      },
      {
        nomDirection: "Direction Export et International",
        description: "Développement des marchés internationaux",
        chefDirection: "Jean-Pierre Rousseau",
        localisation: "Bâtiment A - 4ème étage",
      },
    ],
  });

  console.log("✅ Nouvelles directions créées");

  // Récupérer les IDs des départements existants
  const dirIT = await prisma.directionEntreprise.findFirst({
    where: { nomDirection: "Direction Informatique" },
  });

  const dirRH = await prisma.directionEntreprise.findFirst({
    where: { nomDirection: "Direction des Ressources Humaines" },
  });

  const dirCommerciale = await prisma.directionEntreprise.findFirst({
    where: { nomDirection: "Direction Commerciale" },
  });

  const dirProduction = await prisma.directionEntreprise.findFirst({
    where: { nomDirection: "Direction de Production" },
  });

  const dirFinance = await prisma.directionEntreprise.findFirst({
    where: { nomDirection: "Direction Financière et Comptable" },
  });

  const deptMaintenance = await prisma.departementInformatique.findFirst({
    where: { nomDepartement: "Département maintenance et ingénierie" },
  });

  const deptSystemes = await prisma.departementInformatique.findFirst({
    where: { nomDepartement: "Département systèmes et exploitation" },
  });

  const deptDev = await prisma.departementInformatique.findFirst({
    where: { nomDepartement: "Département études et développement" },
  });

  const deptReseaux = await prisma.departementInformatique.findFirst({
    where: { nomDepartement: "Département réseaux et télécom" },
  });

  const deptSecurite = await prisma.departementInformatique.findFirst({
    where: { nomDepartement: "Département cybersécurité" },
  });

  // 2. NOUVEAUX UTILISATEURS
  const passwordHash = await bcrypt.hash("password123", 12);

  // Utilisateurs privilégiés (IT)
  await prisma.utilisateur.createMany({
    data: [
      {
        nom: "Dupont",
        prenom: "Pierre",
        email: "super_user3@helpdesk.com",
        motDePasse: passwordHash,
        role: "UTILISATEUR_PRIVILEGIE",
        numeroPoste: "012",
        numeroTelephone: "1435",
        etage: 1,
        idDirEntreprise: dirIT.id,
        idDeptInformatique: deptDev.id,
      },
    ],
  });

  await prisma.utilisateur.createMany({
    data: [
      {
        nom: "Bernard",
        prenom: "Alice",
        email: "super_user1@helpdesk.com",
        motDePasse: passwordHash,
        role: "UTILISATEUR_PRIVILEGIE",
        numeroPoste: "0101",
        numeroTelephone: "2001",
        etage: 2,
        idDirEntreprise: dirIT.id,
        idDeptInformatique: deptMaintenance.id,
      },
      {
        nom: "Rousseau",
        prenom: "Marc",
        email: "super_user4@helpdesk.com",
        motDePasse: passwordHash,
        role: "UTILISATEUR_PRIVILEGIE",
        numeroPoste: "102",
        numeroTelephone: "2002",
        etage: 2,
        idDirEntreprise: dirIT.id,
        idDeptInformatique: deptReseaux.id,
      },
      {
        nom: "Garcia",
        prenom: "Sandra",
        email: "super_user5@helpdesk.com",
        motDePasse: passwordHash,
        role: "UTILISATEUR_PRIVILEGIE",
        numeroPoste: "0103",
        numeroTelephone: "2003",
        etage: 2,
        idDirEntreprise: dirIT.id,
        idDeptInformatique: deptSecurite.id,
      },
    ],
  });

  // Intervenants (IT)
  await prisma.utilisateur.createMany({
    data: [
      {
        nom: "Technicien",
        prenom: "Jean",
        email: "jean.technicien@helpdesk.com",
        motDePasse: passwordHash,
        role: "INTERVENANT",
        numeroPoste: "0201",
        numeroTelephone: "3001",
        etage: 1,
        idDirEntreprise: dirIT.id,
        idDeptInformatique: deptMaintenance.id,
      },
      {
        nom: "Network",
        prenom: "Sophie",
        email: "sophie.network@helpdesk.com",
        motDePasse: passwordHash,
        role: "INTERVENANT",
        numeroPoste: "202",
        numeroTelephone: "3002",
        etage: 1,
        idDirEntreprise: dirIT.id,
        idDeptInformatique: deptReseaux.id,
      },
      {
        nom: "DevOps",
        prenom: "Lucas",
        email: "lucas.devops@helpdesk.com",
        motDePasse: passwordHash,
        role: "INTERVENANT",
        numeroPoste: "203",
        numeroTelephone: "3003",
        etage: 2,
        idDirEntreprise: dirIT.id,
        idDeptInformatique: deptSystemes.id,
      },
      {
        nom: "Developer",
        prenom: "Emma",
        email: "emma.developer@helpdesk.com",
        motDePasse: passwordHash,
        role: "INTERVENANT",
        numeroPoste: "204",
        numeroTelephone: "3004",
        etage: 3,
        idDirEntreprise: dirIT.id,
        idDeptInformatique: deptDev.id,
      },
      {
        nom: "Security",
        prenom: "Alexandre",
        email: "alex.security@helpdesk.com",
        motDePasse: passwordHash,
        role: "INTERVENANT",
        numeroPoste: "205",
        numeroTelephone: "3005",
        etage: 1,
        idDirEntreprise: dirIT.id,
        idDeptInformatique: deptSecurite.id,
      },
    ],
  });

  // Utilisateurs standards
  await prisma.utilisateur.createMany({
    data: [
      // Direction RH
      {
        nom: "Durand",
        prenom: "Marie",
        email: "marie.durand@company.com",
        motDePasse: passwordHash,
        role: "UTILISATEUR",
        numeroPoste: "301",
        numeroTelephone: "4001",
        etage: 3,
        idDirEntreprise: dirRH.id,
      },
      {
        nom: "Petit",
        prenom: "Paul",
        email: "paul.petit@company.com",
        motDePasse: passwordHash,
        role: "UTILISATEUR",
        numeroPoste: "302",
        numeroTelephone: "4002",
        etage: 3,
        idDirEntreprise: dirRH.id,
      },
      // Direction Commerciale
      {
        nom: "Moreau",
        prenom: "Julie",
        email: "julie.moreau@company.com",
        motDePasse: passwordHash,
        role: "UTILISATEUR",
        numeroPoste: "401",
        numeroTelephone: "5001",
        etage: 4,
        idDirEntreprise: dirCommerciale.id,
      },
      {
        nom: "Simon",
        prenom: "Antoine",
        email: "antoine.simon@company.com",
        motDePasse: passwordHash,
        role: "UTILISATEUR",
        numeroPoste: "402",
        numeroTelephone: "5002",
        etage: 4,
        idDirEntreprise: dirCommerciale.id,
      },
      // Direction Production
      {
        nom: "Laurent",
        prenom: "Christine",
        email: "christine.laurent@company.com",
        motDePasse: passwordHash,
        role: "UTILISATEUR",
        numeroPoste: "501",
        numeroTelephone: "6001",
        etage: 0,
        idDirEntreprise: dirProduction.id,
      },
      {
        nom: "Roux",
        prenom: "David",
        email: "david.roux@company.com",
        motDePasse: passwordHash,
        role: "UTILISATEUR",
        numeroPoste: "502",
        numeroTelephone: "6002",
        etage: 0,
        idDirEntreprise: dirProduction.id,
      },
      // Direction Finance
      {
        nom: "Blanchard",
        prenom: "Isabelle",
        email: "isabelle.blanchard@company.com",
        motDePasse: passwordHash,
        role: "UTILISATEUR",
        numeroPoste: "601",
        numeroTelephone: "7001",
        etage: 2,
        idDirEntreprise: dirFinance.id,
      },
    ],
  });

  console.log("✅ Nouveaux utilisateurs créés");

  // 3. NOUVELLES CATÉGORIES ET SOUS-CATÉGORIES

  // Catégories Hardware (Département Maintenance)
  const catHardware = await prisma.categorie.create({
    data: {
      nomCategorie: "Matériel informatique",
      description: "Problèmes liés aux équipements hardware",
    },
  });

  await prisma.sousCategorie.createMany({
    data: [
      {
        nomSousCategorie: "Panne ordinateur portable",
        description: "Dysfonctionnements des PC portables",
        solutionType: "Diagnostic hardware, réparation ou remplacement",
        idCategorie: catHardware.id,
        idDeptInformatique: deptMaintenance.id,
      },
      {
        nomSousCategorie: "Panne ordinateur fixe",
        description: "Problèmes sur les PC de bureau",
        solutionType: "Diagnostic composants, réparation ou remplacement",
        idCategorie: catHardware.id,
        idDeptInformatique: deptMaintenance.id,
      },
      {
        nomSousCategorie: "Problème imprimante",
        description: "Dysfonctionnements des imprimantes",
        solutionType: "Maintenance, remplacement cartouches, réparation",
        idCategorie: catHardware.id,
        idDeptInformatique: deptMaintenance.id,
      },
      {
        nomSousCategorie: "Écran défaillant",
        description: "Problèmes d'affichage des moniteurs",
        solutionType: "Vérification câbles, réglages, remplacement",
        idCategorie: catHardware.id,
        idDeptInformatique: deptMaintenance.id,
      },
    ],
  });

  // Catégories Réseau (Département Réseaux)
  const catReseau = await prisma.categorie.create({
    data: {
      nomCategorie: "Problèmes réseau",
      description: "Dysfonctionnements de la connectivité réseau",
    },
  });

  await prisma.sousCategorie.createMany({
    data: [
      {
        nomSousCategorie: "Perte de connexion internet",
        description: "Absence de connectivité internet",
        solutionType:
          "Diagnostic réseau, configuration, redémarrage équipements",
        idCategorie: catReseau.id,
        idDeptInformatique: deptReseaux.id,
      },
      {
        nomSousCategorie: "Lenteur réseau",
        description: "Performances réseau dégradées",
        solutionType: "Analyse bande passante, optimisation, mise à jour",
        idCategorie: catReseau.id,
        idDeptInformatique: deptReseaux.id,
      },
      {
        nomSousCategorie: "Problème WiFi",
        description: "Connexion WiFi instable ou indisponible",
        solutionType: "Configuration WiFi, redémarrage points d'accès",
        idCategorie: catReseau.id,
        idDeptInformatique: deptReseaux.id,
      },
      {
        nomSousCategorie: "Partage de fichiers",
        description: "Impossible d'accéder aux dossiers partagés",
        solutionType: "Configuration partages, vérification droits d'accès",
        idCategorie: catReseau.id,
        idDeptInformatique: deptReseaux.id,
      },
    ],
  });

  // Catégories Logiciels (Département Systèmes)
  const catLogiciel = await prisma.categorie.create({
    data: {
      nomCategorie: "Problèmes logiciels",
      description: "Dysfonctionnements des applications et systèmes",
    },
  });

  await prisma.sousCategorie.createMany({
    data: [
      {
        nomSousCategorie: "Problème Windows",
        description: "Dysfonctionnements du système Windows",
        solutionType: "Réparation système, mise à jour, réinstallation",
        idCategorie: catLogiciel.id,
        idDeptInformatique: deptSystemes.id,
      },
      {
        nomSousCategorie: "Application qui plante",
        description: "Application qui se ferme de manière inattendue",
        solutionType: "Réinstallation, mise à jour, configuration",
        idCategorie: catLogiciel.id,
        idDeptInformatique: deptSystemes.id,
      },
      {
        nomSousCategorie: "Demande installation logiciel",
        description: "Installation de nouveaux logiciels",
        solutionType: "Validation, téléchargement et installation",
        idCategorie: catLogiciel.id,
        idDeptInformatique: deptSystemes.id,
      },
      {
        nomSousCategorie: "Mise à jour système",
        description: "Problèmes liés aux mises à jour",
        solutionType: "Gestion des mises à jour, résolution conflits",
        idCategorie: catLogiciel.id,
        idDeptInformatique: deptSystemes.id,
      },
    ],
  });

  // Catégories Sécurité (Département Cybersécurité)
  const catSecurite = await prisma.categorie.create({
    data: {
      nomCategorie: "Sécurité informatique",
      description: "Problèmes liés à la sécurité et protection des données",
    },
  });

  await prisma.sousCategorie.createMany({
    data: [
      {
        nomSousCategorie: "Mot de passe oublié",
        description: "Réinitialisation de mots de passe",
        solutionType: "Procédure de réinitialisation sécurisée",
        idCategorie: catSecurite.id,
        idDeptInformatique: deptSecurite.id,
      },
      {
        nomSousCategorie: "Compte bloqué",
        description: "Compte utilisateur verrouillé",
        solutionType: "Déverrouillage compte, vérification sécurité",
        idCategorie: catSecurite.id,
        idDeptInformatique: deptSecurite.id,
      },
      {
        nomSousCategorie: "Suspicion virus",
        description: "Détection possible de malware",
        solutionType: "Analyse antivirus, nettoyage, sécurisation",
        idCategorie: catSecurite.id,
        idDeptInformatique: deptSecurite.id,
      },
      {
        nomSousCategorie: "Problème VPN",
        description: "Connexion VPN impossible ou instable",
        solutionType: "Configuration VPN, résolution connectivité",
        idCategorie: catSecurite.id,
        idDeptInformatique: deptSecurite.id,
      },
    ],
  });

  // Catégories Développement (Département Études et Développement)
  const catDeveloppement = await prisma.categorie.create({
    data: {
      nomCategorie: "Développement et applications métier",
      description: "Support pour les applications développées en interne",
    },
  });

  await prisma.sousCategorie.createMany({
    data: [
      {
        nomSousCategorie: "Bug application métier",
        description:
          "Dysfonctionnement dans une application développée en interne",
        solutionType: "Analyse du code, correction de bugs, déploiement",
        idCategorie: catDeveloppement.id,
        idDeptInformatique: deptDev.id,
      },
      {
        nomSousCategorie: "Demande évolution fonctionnelle",
        description: "Nouvelle fonctionnalité demandée sur une application",
        solutionType: "Analyse besoin, développement, tests, déploiement",
        idCategorie: catDeveloppement.id,
        idDeptInformatique: deptDev.id,
      },
      {
        nomSousCategorie: "Problème base de données",
        description: "Dysfonctionnement ou lenteur base de données",
        solutionType: "Optimisation requêtes, maintenance BDD, réparation",
        idCategorie: catDeveloppement.id,
        idDeptInformatique: deptDev.id,
      },
      {
        nomSousCategorie: "Formation utilisateur",
        description: "Besoin de formation sur une application",
        solutionType: "Session de formation, documentation, support",
        idCategorie: catDeveloppement.id,
        idDeptInformatique: deptDev.id,
      },
    ],
  });

  // Catégories Communication (Multi-départements)
  const catCommunication = await prisma.categorie.create({
    data: {
      nomCategorie: "Outils de communication",
      description:
        "Problèmes liés aux outils de communication (mail, téléphonie, visio)",
    },
  });

  await prisma.sousCategorie.createMany({
    data: [
      {
        nomSousCategorie: "Problème messagerie",
        description: "Dysfonctionnement de la messagerie électronique",
        solutionType: "Configuration mail, réparation profil Outlook",
        idCategorie: catCommunication.id,
        idDeptInformatique: deptSystemes.id,
      },
      {
        nomSousCategorie: "Problème téléphonie IP",
        description: "Dysfonctionnement du téléphone IP",
        solutionType: "Configuration téléphone, vérification réseau",
        idCategorie: catCommunication.id,
        idDeptInformatique: deptReseaux.id,
      },
      {
        nomSousCategorie: "Problème visioconférence",
        description: "Impossible de rejoindre ou organiser une visio",
        solutionType: "Configuration outil visio, test audio/vidéo",
        idCategorie: catCommunication.id,
        idDeptInformatique: deptSystemes.id,
      },
    ],
  });

  console.log("✅ Catégories et sous-catégories créées");
  console.log("🎉 Seeding enrichi terminé avec succès!");
}

main()
  .catch((e) => {
    console.error("❌ Erreur seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
