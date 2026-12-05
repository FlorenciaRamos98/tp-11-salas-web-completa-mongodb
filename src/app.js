const express = require("express");
const expressLayouts = require("express-ejs-layouts");
const morgan = require("morgan");
const path = require("node:path");

const middlewareSolicitudes = require("./middleware/solicitudes");
const manejarErrores = require("./middleware/errores");

function crearApp(
  servicioReservas,
  configuracion,
  routerReservas,
  routerApiReservas,
) {
  const app = express();

  const formatoMorgan =
    configuracion.nodeEnv === "production" ? "combined" : "dev";

  app.use(morgan(formatoMorgan));
  app.use(middlewareSolicitudes.identificarSolicitud);
  app.use(middlewareSolicitudes.medirDuracion);

  app.set("view engine", "ejs");
  app.set("views", path.join(__dirname, "..", "views"));

  app.use(expressLayouts);
  app.set("layout", "layouts/main");

  app.use(express.static(path.join(__dirname, "..", "public")));
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());

  app.get("/", (req, res) => {
    res.render("inicio", {
      title: "Reservas de salas de estudio",
    });
  });

  app.get("/estado", async (req, res, next) => {
    try {
      const cantidadReservas = await servicioReservas.contar();

      res.json({
        servicio: "activo",
        reservas: cantidadReservas,
        solicitudId: res.locals.solicitudId,
      });
    } catch (error) {
      next(error);
    }
  });

  app.use("/reservas", routerReservas);
  app.use("/api/reservas", routerApiReservas);

  app.use("/api", (req, res) => {
    res.status(404).json({
      error: "La ruta de la API solicitada no existe.",
    });
  });

  app.use((req, res) => {
    res.status(404).render("no-encontrado", {
      titulo: "Página no encontrada",
      mensaje: "La dirección solicitada no existe.",
    });
  });

  app.use(manejarErrores);

  return app;
}

module.exports = crearApp;
