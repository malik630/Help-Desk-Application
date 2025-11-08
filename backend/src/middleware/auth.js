const jwt = require("jsonwebtoken");
const prisma = require("../config/database");

const auth = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({ message: "Accès refusé. Token manquant." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await prisma.utilisateur.findUnique({
      where: { id: decoded.userId, actif: true },
      include: {
        directionEntreprise: true,
        departementInformatique: true,
      },
    });

    if (!user) {
      return res.status(401).json({ message: "Token invalide." });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: "Token invalide." });
  }
};

// Middleware pour vérifier les rôles
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Accès interdit. Privilèges insuffisants.",
      });
    }
    next();
  };
};

module.exports = { auth, requireRole };
