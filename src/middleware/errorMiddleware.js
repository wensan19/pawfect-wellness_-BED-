// src/middleware/errorMiddleware.js
// Centralized 404 + error handling (single source of truth)

module.exports.notFound = (req, res, next) => {
  // Use for API-only 404 (recommended: app.use("/api", notFound))
  return res.status(404).json({ message: "API route not found" });
};

module.exports.errorHandler = (err, req, res, next) => {
  console.error("[UnhandledError]", err);

  // If headers already sent, delegate to Express default handler
  if (res.headersSent) return next(err);

  // Allow controllers/middleware to pass custom status + safe message
  const status = err.status || err.statusCode || 500;
  const message = err.publicMessage || "Internal server error";

  return res.status(status).json({ message });
};
