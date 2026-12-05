# TP11 – Reemplazo completo de reservas desde la web

## 1. Descripción del proyecto

El proyecto consiste en ampliar la aplicación de reservas de salas mediante la incorporación de la edición completa de reservas desde la interfaz web.

Se permite consultar una reserva, cargar sus datos actuales en un formulario de edición y reemplazar completamente sus siete campos editables.

La edición utiliza el servicio existente de reemplazo completo, compartido con la operación PUT de la API.

Se conserva el funcionamiento heredado del TP10 y TP09, incluyendo las consultas, filtros, ordenamiento, paginación, operaciones de la API y formularios existentes.

La aplicación utiliza Node.js, Express, MongoDB Atlas y Mongoose. El sitio web y la API trabajan sobre la misma base de datos.

**Nombre del proyecto:** `tp-11-salas-web-completa-mongodb`

## 2. Versiones utilizadas

| Tecnología | Versión |
|---|---:|
| Node.js | 24.19.0 |
| npm | 11.17.0 |
| Express | 5.2.1 |
| Mongoose | 9.11.2 |
| EJS | 6.0.1 |
| express-ejs-layouts | 2.5.1 |
| Morgan | 1.12.1 |
| ESLint | 10.12.0 |
| @eslint/js | 10.0.1 |
| Prettier | 3.9.10 |

Se conserva el uso de módulos CommonJS. Las versiones de las
dependencias se comprobaron con `npm ls --depth=0`.

## 3. MongoDB Atlas y configuración DNS

- **Proveedor:** MongoDB Atlas, nivel Free.
- **Base de datos:** `reservas_salas_u11`.
- **Colección:** `reservas`.
- **Configuración privada:** archivo `.env`.
- **Plantilla de configuración:** `.env.example`.

La conexión se realiza mediante variables de entorno. El archivo `.env` contiene los datos privados de conexión y no debe subirse al repositorio.

Se utiliza una base de datos independiente para el TP11, conservando la configuración de conexión y resolución DNS del proyecto.

La configuración DNS se encuentra en `src/config/base-datos.js`.

No se incluyen en este README contraseñas ni cadenas de conexión privadas.

## 4. Instalación y ejecución

### Instalación

Clonar el repositorio y abrir una terminal dentro de la carpeta del proyecto.

Instalar las dependencias:

```bash
npm ci
```

### Configuración del entorno

Crear un archivo `.env` tomando como referencia `.env.example`.

Completar las siguientes variables:

- `PORT=3000`
- `NODE_ENV=development`
- `MONGODB_URI`: cadena de conexión de MongoDB Atlas correspondiente a la base de datos `reservas_salas_u11`.

El archivo `.env` contiene información privada y no debe subirse al repositorio. Se incluye `.env.example` como plantilla, sin credenciales reales.

### Comprobación y ejecución

Verificar el formato y la calidad del código:

```bash
npm run check
```

Comprobar la conexión con MongoDB Atlas:

```bash
node --env-file=.env scripts/comprobar-conexion.js
```

Iniciar la aplicación:

```bash
node --env-file=.env src/index.js
```

Una vez iniciado el servidor, acceder desde el navegador a:

`http://localhost:3000`

## 5. Capas del proyecto

-   **Modelo:** `src/modelos/reserva.js`. Define el esquema de reservas
    y las reglas del modelo.
-   **Servicio:** `src/servicios/reservas.js`. Realiza las operaciones
    asíncronas sobre MongoDB.
-   **Controladores:** `src/controladores/`. Procesan las solicitudes y
    preparan las respuestas.
-   **Middleware:** `src/middleware/`. Valida las solicitudes y gestiona
    los errores.
-   **Rutas:** `src/rutas/`. Define las rutas del sitio y de la API.
-   **Aplicación:** `src/app.js`. Configura Express, las vistas, los
    middlewares y las rutas.
-   **Inicio:** `src/index.js`. Establece la conexión con MongoDB e
    inicia el servidor.

El sitio y la API utilizan la misma base de datos y el mismo servicio
asíncrono de reservas.

## 6. Campos y reglas de validación

  -----------------------------------------------------------------------
  Campo                               Regla
  ----------------------------------- -----------------------------------
  `estudiante`                        Texto obligatorio y con `trim`.

  `email`                             Texto obligatorio, con `trim` y
                                      presencia de `@`.

  `sala`                              `Sala Norte`, `Sala Sur` o
                                      `Sala Multimedia`.

  `fecha`                             Texto obligatorio y con `trim`.

  `turno`                             `Mañana`, `Tarde` o `Noche`.

  `personas`                          Número entero entre 1 y 6.

  `estado`                            `pendiente` o `confirmada`; valor
                                      predeterminado `pendiente` al
                                      crear.
  -----------------------------------------------------------------------

Reglas aplicadas a las solicitudes:

-   **POST:** recibe los seis campos originales. El cliente no asigna
    `estado` ni `_id`; la reserva se crea con estado `pendiente`.
-   **PUT:** exige los siete campos editables, incluido `estado`. Si
    falta un campo obligatorio, responde `400`.
-   **PATCH:** admite únicamente `personas` y `estado`, y requiere que
    se envíe al menos uno de ellos. Los campos omitidos conservan su
    valor.

En PUT y PATCH se rechazan los campos desconocidos, `_id`, operadores
enviados por el cliente (por ejemplo, `$set`), cuerpos ausentes,
arreglos como cuerpo y objetos o arreglos como valor de `personas`.

`personas` admite un número o un texto numérico no vacío. Se comprueba
que el valor sea finito, entero y esté entre 1 y 6. También se rechazan
valores no permitidos para `sala`, `turno` y `estado`.

No se agregan validaciones de calendario, disponibilidad de sala,
solapamiento, cupo compartido ni unicidad.

## 7. Contratos HTTP

Base de la API:

```text
http://localhost:3000/api/reservas
```

### Listado de reservas

**GET /api/reservas**

Permite consultar las reservas mediante filtros, ordenamiento y paginación.

Parámetros disponibles:

| Parámetro | Descripción | Valor predeterminado |
|---|---|---|
| `sala` | Filtra por el nombre exacto de la sala. | Sin filtro |
| `orden` | Ordena por estudiante o cantidad de personas. | `estudiante` |
| `pagina` | Número de página. | `1` |
| `limite` | Cantidad máxima de resultados por página. | `2` |

Opciones de ordenamiento:

- `estudiante`: orden alfabético por estudiante.
- `personas-asc`: cantidad de personas ascendente.
- `personas-desc`: cantidad de personas descendente.

Se utiliza `_id` ascendente como criterio de desempate.

Validaciones:

- `sala` debe ser un único texto no vacío.
- `orden` debe ser una opción permitida.
- `pagina` debe ser un entero entre 1 y 1000.
- `limite` debe ser un entero entre 1 y 20.
- Se rechazan parámetros desconocidos y parámetros repetidos.

Los parámetros inválidos responden `400 Bad Request`.

Una consulta correcta responde `200 OK` con el siguiente formato:

```json
{
  "datos": [],
  "pagina": 1,
  "limite": 2,
  "total": 6,
  "paginas": 3
}
```

Cada elemento de `datos` contiene `id`, `estudiante`, `email`, `sala`, `fecha`, `turno`, `personas` y `estado`. No se exponen `_id` ni `__v`.

Si no hay coincidencias o la página solicitada no contiene resultados, la respuesta es `200 OK` con `datos` vacío y los metadatos correspondientes.

### Consulta individual

**GET /api/reservas/:id**

Responde `200` con la reserva solicitada o `404` si no existe. Se conserva el contrato anterior del TP09.

### Creación

**POST /api/reservas**

Responde `201` con el recurso creado y el encabezado `Location`. El estado inicial es `pendiente`.

### Reemplazo completo

**PUT /api/reservas/:id**

Requiere los siete campos editables y responde `200` con el recurso actualizado.

### Actualización parcial

**PATCH /api/reservas/:id**

Permite modificar `personas` o `estado` y responde `200` con el recurso actualizado.

### Eliminación

**DELETE /api/reservas/:id**

Realiza la eliminación física y responde `204 No Content` cuando se elimina correctamente.

### Respuestas de error

- `400`: parámetros, identificadores o datos inválidos.
- `404`: reserva inexistente.
- `500`: error inesperado con un mensaje seguro.

Las operaciones de escritura conservan las validaciones y el funcionamiento heredados del TP09.

### Edición completa desde la web

La aplicación permite editar una reserva existente mediante un formulario que carga sus datos actuales.

- **GET `/reservas/:id/editar`**: busca la reserva y muestra el formulario con sus siete campos editables precargados.
- **POST `/reservas/:id/editar`**: recibe los siete campos, valida los datos y realiza el reemplazo completo mediante el servicio existente.

Los campos editables son:

- `estudiante`
- `email`
- `sala`
- `fecha`
- `turno`
- `personas`
- `estado`

Si el reemplazo es correcto, la aplicación responde con una redirección **303 See Other** hacia `/reservas/:id`, donde se muestra la reserva actualizada.

Si los datos del formulario no son válidos, se muestra una respuesta HTML **400 Bad Request**, conservando los valores ingresados para corregirlos.

Si el identificador tiene un formato inválido, se responde con **400**. Si tiene un formato válido pero la reserva no existe, se responde con **404**.

La opción **Cancelar** vuelve al detalle de la reserva sin guardar los cambios.

## 8. Solicitudes y pruebas realizadas

Se realizaron pruebas desde el navegador y Postman para verificar el funcionamiento de la edición completa de reservas y conservar las operaciones heredadas.

### Pruebas de edición desde la web

- Se comprobó que el formulario de edición carga los siete campos de la reserva.
- Se modificaron la cantidad de personas y el estado, verificando que los cambios se guardaran correctamente.
- Se comprobó que la reserva conserva el mismo identificador después del reemplazo.
- Se verificó que la opción Cancelar no modifica los datos.
- Se enviaron datos inválidos y se comprobó que la aplicación responde con HTML 400, conservando los valores ingresados.
- Se verificó el comportamiento para identificadores inválidos (400) y reservas inexistentes (404).

### Pruebas de reemplazo completo mediante la API

- Se envió un PUT con los siete campos permitidos y se obtuvo una respuesta 200.
- Se comprobó que el reemplazo conserva el identificador de la reserva.
- Se envió un PUT incompleto, omitiendo el campo `estado`, y se obtuvo una respuesta 400.
- Se verificó que el PUT incompleto no modifica los datos almacenados.

### Pruebas de persistencia y funcionamiento heredado

- Se reinició el servidor y se comprobó que los datos continuaban almacenados en MongoDB Atlas.
- Se verificó la creación de una reserva desde el formulario web.
- Se comprobó la consulta de reservas existentes.

Las pruebas se documentaron mediante capturas de pantalla almacenadas en la carpeta `evidencias`.

## 9. Persistencia de datos

La aplicación utiliza MongoDB Atlas para almacenar las reservas de manera persistente.

Para comprobar la persistencia se realizaron las siguientes pruebas:

- Se crearon reservas desde el formulario web.
- Se modificó una reserva mediante el formulario de edición.
- Se verificó que el reemplazo completo actualizara los siete campos sin cambiar el identificador.
- Se comprobó que una solicitud inválida no modificara los datos almacenados.
- Se reinició el servidor y se consultó nuevamente la reserva, verificando que los datos continuaban disponibles.

Las pruebas confirmaron que la información permanece almacenada en MongoDB Atlas después de reiniciar la aplicación.

## 10. Evidencias

En la carpeta `evidencias` se incluyen capturas de pantalla que documentan las pruebas realizadas durante el desarrollo del TP11.

Las evidencias muestran:

- Formulario de edición con los siete campos precargados.
- Cancelación de la edición sin modificar la reserva.
- Reemplazo correcto desde la web y verificación mediante la API.
- Actualización del formulario después de modificar la reserva.
- PUT completo correcto y PUT incompleto rechazado.
- Verificación de que los datos no cambian ante solicitudes inválidas.
- Respuesta HTML 400 y conservación de los valores ingresados.
- Redirección 303 después de una edición válida.
- Persistencia de los datos después de reiniciar el servidor.
- Respuestas 400 y 404 para identificadores inválidos e inexistentes.
- Creación y consulta de reservas para comprobar el funcionamiento heredado.