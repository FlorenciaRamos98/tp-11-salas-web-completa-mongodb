const mongoose = require("mongoose");

function manejarErrores(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const esApi =
    req.originalUrl === "/api" || req.originalUrl.startsWith("/api/");

  let estado = 500;
  let mensaje = "Ocurrió un error interno en el servidor.";

  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    estado = 400;
    mensaje = "El JSON enviado no tiene un formato válido.";
  } else if (error instanceof mongoose.Error.CastError) {
    estado = 400;
    mensaje = "El identificador proporcionado no es válido.";
  } else if (error instanceof mongoose.Error.ValidationError) {
    estado = 400;
    mensaje = "Los datos de la reserva no son válidos.";
  }

  if (estado === 500) {
    console.error("Error interno del servidor:", error.name);
  }

  if (esApi) {
    return res.status(estado).json({
      error: mensaje,
    });
  }

  return res.status(estado).render("no-encontrado", {
    titulo: estado === 400 ? "Solicitud inválida" : "Error del servidor",
    mensaje,
  });
}

module.exports = manejarErrores;
