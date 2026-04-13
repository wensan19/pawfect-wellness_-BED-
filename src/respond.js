// src/respond.js
// Central helper for consistent API responses.
// Keeps controllers clean and prevents repeated res.status(...).json(...)

module.exports.ok = (res, data, message) => {
  res.status(200).json({
    message: message || "OK",
    data: data,
  });
};

module.exports.created = (res, data, message) => {
  res.status(201).json({
    message: message || "Created",
    data: data,
  });
};

module.exports.noContent = (res) => {
  res.status(204).send();
};

module.exports.badRequest = (res, message) => {
  res.status(400).json({ message: message || "Bad request" });
};

module.exports.unauthorized = (res, message) => {
  res.status(401).json({ message: message || "Unauthorized" });
};

module.exports.forbidden = (res, message) => {
  res.status(403).json({ message: message || "Forbidden" });
};

module.exports.notFound = (res, message) => {
  res.status(404).json({ message: message || "Not found" });
};

module.exports.conflict = (res, message) => {
  res.status(409).json({ message: message || "Conflict" });
};

//  One place for server errors
// We keep console.error here so controllers don’t repeat it.
module.exports.serverError = (res, error, context) => {
  if (context) console.error(context);
  console.error(error);

  res.status(500).json({
    message: "Internal server error",
  });
};
