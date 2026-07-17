const jwt = require("jsonwebtoken");

/**
 * Verifies the Bearer JWT issued by Better Auth.
 * Attaches req.user = { id, email } on success.
 */
function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No token provided" });
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, process.env.BETTER_AUTH_SECRET);
    // Better Auth stores userId in sub or id field
    req.user = {
      id: payload.sub || payload.id || payload.userId,
      email: payload.email,
    };
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

module.exports = auth;
