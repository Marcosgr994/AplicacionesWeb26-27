# Centro de Formación - Aplicaciones Web 26-27

Plataforma web de gestión de un centro de formación. Backend en Node.js con Express, vistas EJS y MariaDB; frontend en HTML, CSS y JavaScript con Fetch.

Autores: Marcos Gago Rivas y Andrea Díaz Soler.

## Requisitos

- Node.js 20.10 o superior, mejor la versión LTS actual (`node --version`), y npm.
- XAMPP con MySQL/MariaDB arrancado.

## Base de datos

1. En phpMyAdmin, importar `aw_practica.sql` y después `aw_datos.sql` (una sola vez).
2. Si hay que reinicializar, borrar antes la base `aw_practica` y repetir los dos pasos.

## Instalación y arranque

1. `npm install` (instala también `express-session`).
2. Copiar `.env.example` a `.env` y ajustar los valores. `SESSION_SECRET` debe ser una cadena larga y aleatoria.
3. `npm start` y abrir http://localhost:3000.

Para desarrollo con reinicio automático: `npm run dev`.

## Usuarios de prueba (aw_datos.sql)

| Rol | Correo | Contraseña |
| --- | --- | --- |
| admin | laura.mendez@cforma.test | Aula2026! |
| alumno | daniel.ruiz@cforma.test | Aula2026! |

El script oficial guarda estas contraseñas en texto claro. En el primer inicio de sesión de cada usuario el servidor las sustituye por un hash scrypt. Las cuentas creadas desde el formulario de registro se guardan siempre con hash.

## Sesiones y roles

- Sesión de servidor con `express-session`: cookie `aw.sid` (`HttpOnly`, `SameSite=Lax`, dos horas de duración). Al iniciar sesión se genera un identificador nuevo; al cerrarla se destruye en el servidor.
- Roles `alumno` y `admin`. El rol nunca se recibe del cliente: el registro crea siempre alumnos.
- Solo los usuarios activos pueden iniciar sesión. Un fallo de credenciales devuelve siempre el mismo mensaje.
- Contraseña: entre 8 y 72 caracteres, con al menos una letra y un número.
- Páginas protegidas: `/matriculas` y `/perfil` exigen sesión; `/admin/*` exige rol `admin` (sin sesión redirige a `/login`, con otro rol responde 403). Los permisos se vuelven a comprobar en cada operación de la API.

## API REST

| Método y ruta | Acceso | Descripción |
| --- | --- | --- |
| `POST /api/auth/registro` | público | Crea una cuenta de alumno (`nombre`, `email`, `password`, `confirmacion`) |
| `POST /api/auth/login` | público | Inicia sesión (`email`, `password`) |
| `POST /api/auth/logout` | público | Cierra la sesión |
| `GET /api/auth/sesion` | público | Devuelve el usuario de la sesión o `null` |
| `GET /api/cursos` | público | Cursos activos; el administrador recibe también los inactivos |
| `GET /api/cursos/:id` | público | Detalle de un curso (los inactivos solo para el administrador) |
| `POST /api/cursos` | admin | Crea un curso |
| `PUT /api/cursos/:id` | admin | Modifica un curso |
| `DELETE /api/cursos/:id` | admin | Elimina un curso |
| `GET /api/docentes`, `GET /api/aulas` | público | Listados para formularios y consulta |
| `GET /api/imagenes/cursos` | admin | Imágenes disponibles en `public/img/cursos` |
| `GET /api/usuarios` | admin | Listado de usuarios (sin contraseñas) |

Los errores de validación responden `400` con `{ "error": "...", "errores": { "campo": "mensaje" } }`. Sin sesión se responde `401`; sin permisos, `403`.

### Reglas de los cursos

- Obligatorios: nombre (máx. 100), docente, aula, fechas de inicio y fin, plazas. Opcionales: descripción, horario (máx. 100) e imagen.
- La fecha de fin no puede ser anterior a la de inicio; las plazas son un entero entre 1 y 1000 y no pueden superar la capacidad del aula.
- El docente y el aula deben existir y estar activos (al editar se permite mantener los ya asignados).
- La imagen es una ruta relativa `img/cursos/archivo.png` (png, jpg, jpeg, webp o gif).
- Al modificar, las plazas no pueden quedar por debajo de las matrículas activas.
- No se elimina un curso con matrículas (`409`); se puede marcar como inactivo.
- Cada alta, modificación o baja usa consultas parametrizadas y una transacción con bloqueo de la fila del curso.

## Estructura

```
├── public/              Recursos estáticos
│   ├── css/
│   ├── img/             Rutas como en la BD
│   │   ├── cursos/      curso01.png ... curso08.png
│   │   └── docentes/    docente01.png ... docente12.png
│   └── js/              JavaScript del cliente
├── routes/              api.js (/api/...) y paginas.js (páginas con control de acceso)
├── controllers/         Lógica de cada ruta de la API
├── models/              Acceso a datos (SQL parametrizado)
├── middleware/          Sesión y permisos
├── utils/               Validaciones, hash de contraseñas y errores
├── config/db.js         Pool de conexiones a MariaDB
├── views/               Vistas EJS y partials
├── app.js               Punto de entrada
├── .env.example         Plantilla de configuración
└── package.json
```

## Estado

- Hecho: sesiones, registro, login y logout; catálogo desde la API; CRUD de cursos para el administrador; listado de usuarios.
- Pendiente: API de matrículas (matricular, cancelar, reactivar), docentes y aulas desde la API en sus páginas, perfil.
