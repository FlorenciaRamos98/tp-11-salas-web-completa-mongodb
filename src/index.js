const obtenerConfiguracion = require("./config/entorno");
const {
  conectarBaseDatos,
  desconectarBaseDatos,
} = require("./config/base-datos");
const crearApp = require("./app");
const crearServicioReservas = require("./servicios/reservas");
const crearControladorReservas = require("./controladores/reservas");
const crearRouterReservas = require("./rutas/reservas");
const middlewareReservas = require("./middleware/reservas");
const crearControladorApiReservas = require("./controladores/api-reservas");
const crearRouterApiReservas = require("./rutas/api-reservas");

async function iniciarServidor() {
  let servidor;

  try {
    const configuracion = obtenerConfiguracion();

    await conectarBaseDatos();

    const servicioReservas = crearServicioReservas();

    const controladorReservas = crearControladorReservas(servicioReservas);

    const routerReservas = crearRouterReservas(
      controladorReservas,
      middlewareReservas,
    );

    const controladorApiReservas =
      crearControladorApiReservas(servicioReservas);

    const routerApiReservas = crearRouterApiReservas(
      controladorApiReservas,
      middlewareReservas,
    );

    const app = crearApp(
      servicioReservas,
      configuracion,
      routerReservas,
      routerApiReservas,
    );

    servidor = app.listen(configuracion.port, () => {
      console.log(
        `Servidor iniciado en http://localhost:${configuracion.port}`,
      );
    });

    let cerrando = false;

    async function cerrarServidor() {
      if (cerrando) {
        return;
      }

      cerrando = true;

      if (servidor) {
        servidor.close(async (error) => {
          if (error) {
            console.error("Error al cerrar el servidor:", error.message);
            process.exitCode = 1;
          }

          try {
            await desconectarBaseDatos();
            console.log("Conexión con MongoDB cerrada.");
          } catch (errorDesconexion) {
            console.error(
              "Error al cerrar la conexión con MongoDB:",
              errorDesconexion.message,
            );
            process.exitCode = 1;
          }
        });
      }
    }

    process.on("SIGINT", cerrarServidor);
    process.on("SIGTERM", cerrarServidor);
  } catch (error) {
    console.error("No se pudo iniciar el servidor:", error.message);

    try {
      await desconectarBaseDatos();
    } catch {
      // La conexión puede no haberse establecido.
    }

    process.exitCode = 1;
  }
}

iniciarServidor();
