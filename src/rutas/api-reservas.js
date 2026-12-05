const express = require("express");

function crearRouterApiReservas(controladorApiReservas, middlewareReservas) {
  const router = express.Router();

  // Consultar reservas
  router.get("/", controladorApiReservas.listarApi);
  router.get("/:id", controladorApiReservas.detalle);

  // Crear una reserva
  router.post("/", controladorApiReservas.crear);

  // Reemplazar una reserva completa (PUT)
  router.put(
    "/:id",
    middlewareReservas.validarCuerpoApi,
    middlewareReservas.validarReservaPUT,
    controladorApiReservas.reemplazar,
  );

  // Actualizar parcialmente una reserva (PATCH)
  router.patch(
    "/:id",
    middlewareReservas.validarCuerpoApi,
    middlewareReservas.validarReservaPATCH,
    controladorApiReservas.actualizar,
  );

  // Eliminar una reserva (DELETE)
  router.delete("/:id", controladorApiReservas.eliminar);

  return router;
}

module.exports = crearRouterApiReservas;
