const { Reserva } = require("../modelos/reserva");

function crearServicioReservas() {
  async function listar() {
    return Reserva.find().lean();
  }

  async function consultar(sala, orden = "estudiante", pagina = 1, limite = 2) {
    const filtro = {};

    const ordenesPermitidos = {
      estudiante: { estudiante: 1, _id: 1 },
      "personas-asc": { personas: 1, _id: 1 },
      "personas-desc": { personas: -1, _id: 1 },
    };

    if (sala) {
      filtro.sala = sala.trim();
    }

    const ordenMongo = ordenesPermitidos[orden];
    const salto = (pagina - 1) * limite;

    const total = await Reserva.countDocuments(filtro);

    const datos = await Reserva.find(filtro)
      .select("estudiante email sala fecha turno personas estado")
      .sort(ordenMongo)
      .skip(salto)
      .limit(limite)
      .lean();

    return {
      datos,
      total,
    };
  }

  async function buscarPorId(id) {
    return Reserva.findById(id).lean();
  }

  async function contar() {
    return Reserva.countDocuments();
  }

  async function crear(datos) {
    const nuevaReserva = new Reserva(datos);
    const reservaGuardada = await nuevaReserva.save();

    return reservaGuardada.toObject();
  }

  // Reemplazar completamente una reserva (PUT)
  async function reemplazar(id, datos) {
    const reemplazo = {
      estudiante: datos.estudiante,
      email: datos.email,
      sala: datos.sala,
      fecha: datos.fecha,
      turno: datos.turno,
      personas: datos.personas,
      estado: datos.estado,
    };

    const reservaReemplazada = await Reserva.findOneAndReplace(
      { _id: id },
      reemplazo,
      {
        runValidators: true,
        returnDocument: "after",
        upsert: false,
      },
    );

    return reservaReemplazada ? reservaReemplazada.toObject() : null;
  }

  // Actualizar parcialmente una reserva (PATCH)
  async function actualizar(id, datos) {
    const cambios = {};

    if (Object.hasOwn(datos, "personas")) {
      cambios.personas = datos.personas;
    }

    if (Object.hasOwn(datos, "estado")) {
      cambios.estado = datos.estado;
    }

    const reservaActualizada = await Reserva.findOneAndUpdate(
      { _id: id },
      { $set: cambios },
      {
        runValidators: true,
        returnDocument: "after",
        upsert: false,
      },
    );

    return reservaActualizada ? reservaActualizada.toObject() : null;
  }

  // Eliminar físicamente una reserva (DELETE)
  async function eliminar(id) {
    const resultado = await Reserva.deleteOne({ _id: id });

    return resultado.deletedCount === 1;
  }

  return {
    listar,
    consultar,
    buscarPorId,
    contar,
    crear,
    reemplazar,
    actualizar,
    eliminar,
  };
}

module.exports = crearServicioReservas;
