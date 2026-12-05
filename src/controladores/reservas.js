function crearControladorReservas(servicioReservas) {
  async function listar(req, res, next) {
    try {
      const reservas = await servicioReservas.listar();

      res.render("reservas/lista", {
        title: "Reservas",
        reservas,
      });
    } catch (error) {
      next(error);
    }
  }

  function mostrarFormulario(req, res) {
    res.render("reservas/nueva", {
      title: "Nueva reserva",
      error: null,
      datos: null,
    });
  }

  async function detalle(req, res, next) {
    try {
      const reserva = await servicioReservas.buscarPorId(req.params.id);

      if (!reserva) {
        return res.status(404).render("no-encontrado", {
          titulo: "Reserva no encontrada",
          mensaje: "La reserva solicitada no existe.",
        });
      }

      res.render("reservas/detalle", {
        title: "Detalle de reserva",
        reserva,
      });
    } catch (error) {
      next(error);
    }
  }

  async function crear(req, res, next) {
    try {
      await servicioReservas.crear(req.reservaValidada);
      res.redirect("/reservas");
    } catch (error) {
      next(error);
    }
  }

  async function mostrarEdicion(req, res, next) {
    try {
      const reserva = await servicioReservas.buscarPorId(req.params.id);

      if (!reserva) {
        return res.status(404).render("no-encontrado", {
          titulo: "Reserva no encontrada",
          mensaje: "La reserva que intentás editar no existe.",
        });
      }

      res.render("reservas/editar", {
        title: "Editar reserva",
        error: null,
        datos: reserva,
        id: reserva._id,
      });
    } catch (error) {
      next(error);
    }
  }

  async function guardarEdicion(req, res, next) {
    const id = req.params.id;

    const camposPermitidos = [
      "estudiante",
      "email",
      "sala",
      "fecha",
      "turno",
      "personas",
      "estado",
    ];

    const cuerpo = req.body;

    const responderError = (mensaje) =>
      res.status(400).render("reservas/editar", {
        title: "Editar reserva",
        error: mensaje,
        datos: cuerpo,
        id,
      });

    try {
      if (
        !cuerpo ||
        typeof cuerpo !== "object" ||
        Array.isArray(cuerpo) ||
        Object.keys(cuerpo).length !== camposPermitidos.length ||
        Object.keys(cuerpo).some((campo) => !camposPermitidos.includes(campo))
      ) {
        return responderError(
          "Debés enviar exactamente los siete campos permitidos.",
        );
      }

      const {
        estudiante,
        email,
        sala,
        fecha,
        turno,
        personas: personasOriginales,
        estado,
      } = cuerpo;

      if (
        typeof estudiante !== "string" ||
        typeof email !== "string" ||
        typeof sala !== "string" ||
        typeof fecha !== "string" ||
        typeof turno !== "string" ||
        typeof personasOriginales !== "string" ||
        typeof estado !== "string"
      ) {
        return responderError("Todos los campos deben contener datos válidos.");
      }

      const datos = {
        estudiante: estudiante.trim(),
        email: email.trim(),
        sala: sala.trim(),
        fecha: fecha.trim(),
        turno: turno.trim(),
        estado: estado.trim(),
      };

      if (
        !datos.estudiante ||
        !datos.email ||
        !datos.sala ||
        !datos.fecha ||
        !datos.turno ||
        !personasOriginales.trim() ||
        !datos.estado
      ) {
        return responderError("Todos los campos son obligatorios.");
      }

      const personas = Number(personasOriginales);

      if (!datos.email.includes("@")) {
        return responderError("El email debe contener @.");
      }

      if (!["Sala Norte", "Sala Sur", "Sala Multimedia"].includes(datos.sala)) {
        return responderError("La sala seleccionada no es válida.");
      }

      if (!["Mañana", "Tarde", "Noche"].includes(datos.turno)) {
        return responderError("El turno seleccionado no es válido.");
      }

      if (
        !Number.isFinite(personas) ||
        !Number.isInteger(personas) ||
        personas < 1 ||
        personas > 6
      ) {
        return responderError(
          "La cantidad de personas debe ser un entero entre 1 y 6.",
        );
      }

      if (!["pendiente", "confirmada"].includes(datos.estado)) {
        return responderError("El estado seleccionado no es válido.");
      }

      const reservaValidada = {
        ...datos,
        personas,
      };

      const reservaReemplazada = await servicioReservas.reemplazar(
        id,
        reservaValidada,
      );

      if (!reservaReemplazada) {
        return res.status(404).render("no-encontrado", {
          titulo: "Reserva no encontrada",
          mensaje: "La reserva que intentás editar no existe.",
        });
      }

      return res.redirect(303, `/reservas/${id}`);
    } catch (error) {
      if (error instanceof Error && error.name === "ValidationError") {
        return responderError("Los datos de la reserva no son válidos.");
      }

      next(error);
    }
  }

  return {
    listar,
    mostrarFormulario,
    detalle,
    crear,
    mostrarEdicion,
    guardarEdicion,
  };
}

module.exports = crearControladorReservas;
