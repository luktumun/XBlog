export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.name === "MulterError") return res.status(400).json({ message: error.message });
  if (error.name === "ValidationError") {
    return res.status(400).json({ message: error.message });
  }
  if (error.code === 11000) return res.status(409).json({ message: "Email address is already registered" });
  if (error.name === "CastError") return res.status(400).json({ message: "Invalid identifier" });
  console.error(error);
  res.status(error.status || 500).json({ message: error.message || "Internal server error" });
}
