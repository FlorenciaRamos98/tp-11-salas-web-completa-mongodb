const salasPermitidas = ["Sala Norte", "Sala Sur", "Sala Multimedia"];
const turnosPermitidos = ["Mañana", "Tarde", "Noche"];
const estadosPermitidos = ["pendiente", "confirmada"];

function prepararAreaReservas(req, res, next) {
  res.locals.seccion = "Reservas de salas";
  next();
}

// Validación del formulario HTML
function validarReserva(req, res, next) {
  const cuerpo = req.body;

  if (!cuerpo || typeof cuerpo !== "object" || Array.isArray(cuerpo)) {
    return responderError(
      req,
      res,
      "Todos los campos son obligatorios y los datos deben ser válidos.",
      {},
    );
  }

  const {
    estudiante,
    email,
    sala,
    fecha,
    turno,
    personas: personasOriginales,
  } = cuerpo;

  if (
    typeof estudiante !== "string" ||
    typeof email !== "string" ||
    typeof sala !== "string" ||
    typeof fecha !== "string" ||
    typeof turno !== "string" ||
    typeof personasOriginales !== "string"
  ) {
    return responderError(
      req,
      res,
      "Todos los campos son obligatorios y los datos deben ser válidos.",
      cuerpo,
    );
  }

  const datos = {
    estudiante: estudiante.trim(),
    email: email.trim(),
    sala: sala.trim(),
    fecha: fecha.trim(),
    turno: turno.trim(),
  };

  const personas = Number(personasOriginales);

  if (
    !datos.estudiante ||
    !datos.email ||
    !datos.sala ||
    !datos.fecha ||
    !datos.turno ||
    !personasOriginales.trim() ||
    !Number.isInteger(personas)
  ) {
    return responderError(
      req,
      res,
      "Todos los campos son obligatorios y los datos deben ser válidos.",
      cuerpo,
    );
  }

  if (!datos.email.includes("@")) {
    return responderError(req, res, "El email debe contener @.", cuerpo);
  }

  if (!salasPermitidas.includes(datos.sala)) {
    return responderError(
      req,
      res,
      "La sala seleccionada no es válida.",
      cuerpo,
    );
  }

  if (!turnosPermitidos.includes(datos.turno)) {
    return responderError(
      req,
      res,
      "El turno seleccionado no es válido.",
      cuerpo,
    );
  }

  if (personas < 1 || personas > 6) {
    return responderError(
      req,
      res,
      "La cantidad de personas debe estar entre 1 y 6.",
      cuerpo,
    );
  }

  req.reservaValidada = {
    ...datos,
    personas,
  };

  next();
}

// Comprueba que el cuerpo sea un objeto JSON
function validarCuerpoApi(req, res, next) {
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({
      error: "El cuerpo de la solicitud debe ser un objeto JSON.",
    });
  }

  next();
}

// Valida un número de personas
function validarPersonas(personas) {
  if (typeof personas !== "number" && typeof personas !== "string") {
    return false;
  }

  if (typeof personas === "string" && !personas.trim()) {
    return false;
  }

  const numero = Number(personas);

  return (
    Number.isFinite(numero) &&
    Number.isInteger(numero) &&
    numero >= 1 &&
    numero <= 6
  );
}

// Valida los campos completos para PUT
function validarReservaPUT(req, res, next) {
  const cuerpo = req.body;

  const camposPermitidos = [
    "estudiante",
    "email",
    "sala",
    "fecha",
    "turno",
    "personas",
    "estado",
  ];

  const camposRecibidos = Object.keys(cuerpo);

  if (
    camposRecibidos.length !== camposPermitidos.length ||
    camposRecibidos.some((campo) => !camposPermitidos.includes(campo))
  ) {
    return res.status(400).json({
      error: "PUT requiere los siete campos permitidos de la reserva.",
    });
  }

  const datos = {
    estudiante: cuerpo.estudiante,
    email: cuerpo.email,
    sala: cuerpo.sala,
    fecha: cuerpo.fecha,
    turno: cuerpo.turno,
    personas: cuerpo.personas,
    estado: cuerpo.estado,
  };

  if (
    typeof datos.estudiante !== "string" ||
    !datos.estudiante.trim() ||
    typeof datos.email !== "string" ||
    !datos.email.trim() ||
    !datos.email.includes("@") ||
    typeof datos.sala !== "string" ||
    !salasPermitidas.includes(datos.sala.trim()) ||
    typeof datos.fecha !== "string" ||
    !datos.fecha.trim() ||
    typeof datos.turno !== "string" ||
    !turnosPermitidos.includes(datos.turno.trim()) ||
    !validarPersonas(datos.personas) ||
    typeof datos.estado !== "string" ||
    !estadosPermitidos.includes(datos.estado)
  ) {
    return res.status(400).json({
      error: "Los datos enviados para reemplazar la reserva no son válidos.",
    });
  }

  req.reservaValidada = {
    estudiante: datos.estudiante.trim(),
    email: datos.email.trim(),
    sala: datos.sala.trim(),
    fecha: datos.fecha.trim(),
    turno: datos.turno.trim(),
    personas: Number(datos.personas),
    estado: datos.estado,
  };

  next();
}

// Valida los campos permitidos para PATCH
function validarReservaPATCH(req, res, next) {
  const cuerpo = req.body;
  const camposRecibidos = Object.keys(cuerpo);
  const camposPermitidos = ["personas", "estado"];

  if (
    camposRecibidos.length === 0 ||
    camposRecibidos.some((campo) => !camposPermitidos.includes(campo))
  ) {
    return res.status(400).json({
      error: "PATCH requiere al menos un campo permitido: personas o estado.",
    });
  }

  const cambios = {};

  if (Object.hasOwn(cuerpo, "personas")) {
    if (!validarPersonas(cuerpo.personas)) {
      return res.status(400).json({
        error: "La cantidad de personas debe ser un entero entre 1 y 6.",
      });
    }

    cambios.personas = Number(cuerpo.personas);
  }

  if (Object.hasOwn(cuerpo, "estado")) {
    if (
      typeof cuerpo.estado !== "string" ||
      !estadosPermitidos.includes(cuerpo.estado)
    ) {
      return res.status(400).json({
        error: "El estado debe ser pendiente o confirmada.",
      });
    }

    cambios.estado = cuerpo.estado;
  }

  req.reservaValidada = cambios;

  next();
}

function responderError(req, res, mensaje, datos) {
  return res.status(400).render("reservas/nueva", {
    title: "Nueva reserva",
    error: mensaje,
    datos,
  });
}

module.exports = {
  prepararAreaReservas,
  validarReserva,
  validarCuerpoApi,
  validarReservaPUT,
  validarReservaPATCH,
};
