import jwt from "jsonwebtoken";

export function authenticateToken(req, res, next) {

  const authHeader = req.headers["authorization"];

  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Tizimga kirish uchun token taqdim etilishi shart."
    });
  }

  jwt.verify(token, process.env.JWT_SECRET || "meditrack_super_secret_key_2026", (err, decodedUser) => {

    if (err) {
      return res.status(403).json({
        success: false,
        message: "Yaroqsiz yoki muddati o'tgan token."
      });
    }

    req.user = decodedUser;

    next();
  });
}

export function requireRoles(allowedRoles) {
  return (req, res, next) => {

    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Sizda ushbu amalni bajarish uchun yetarli huquq yo'q."
      });
    }

    next();
  };
}
