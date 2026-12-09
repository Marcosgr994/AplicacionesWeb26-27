CENTRO DE FORMACION - APLICACIONES WEB 26-27 (UCM)
Autores: Marcos Gago Rivas y Andrea Diaz Soler

Aplicacion web de gestion de un centro de formacion. Backend en Node.js con Express
(CommonJS, DAOs con callbacks y libreria mysql), vistas EJS, Bootstrap 5 y jQuery en el
cliente, y base de datos MariaDB/MySQL.



1. REQUISITOS
-------------
- Node.js 18 o superior (se recomienda la version LTS). Comprobar: node --version
- npm (incluido con Node.js).
- XAMPP con MySQL/MariaDB (modulo MySQL arrancado).
- Un navegador web actual.


2. BASE DE DATOS
----------------
1. Arrancar el modulo MySQL desde el panel de control de XAMPP.
2. Abrir http://localhost/phpmyadmin
3. Importar, en este orden y una sola vez:
     a) aw_practica.sql   (crea la base aw_practica y las cinco tablas)
     b) aw_datos.sql      (carga los datos iniciales)
4. Para reinicializar: borrar la base aw_practica desde phpMyAdmin y repetir el paso 3.
   Si el borrado falla con el error #1010, parar MySQL, eliminar la carpeta
   aw_practica dentro de xampp\mysql\data, arrancar MySQL de nuevo e importar.

El esquema oficial no se ha modificado.


3. INSTALACION Y PUESTA EN MARCHA
---------------------------------
1. Abrir una terminal en la carpeta del proyecto (la que contiene package.json).
2. Instalar las dependencias:
     npm install
3. Crear el fichero de configuracion copiando la plantilla:
     Windows (PowerShell):  Copy-Item .env.example .env
     Linux / macOS:         cp .env.example .env
   Contenido de .env (ajustar si el laboratorio usa otros valores):
     DB_HOST=127.0.0.1
     DB_PORT=3306
     DB_USER=root
     DB_PASS=
     DB_NAME=aw_practica
     PORT=3000
     SESSION_SECRET=una-cadena-larga-y-aleatoria
4. Arrancar el servidor:
     npm start
   Debe mostrar que el servidor escucha en http://localhost:3000.
5. Abrir http://localhost:3000 en el navegador.

Para desarrollo con reinicio automatico: npm run dev


4. USUARIOS DE PRUEBA (datos iniciales)
---------------------------------------
  Administrador:  laura.mendez@cforma.test   /  Aula2026!
  Alumno:         daniel.ruiz@cforma.test    /  Aula2026!
El resto de alumnos usan la misma contrasena. Son cuentas solo para el entorno local.
Los datos iniciales guardan las contrasenas en texto claro (excepcion indicada en el script
oficial): el servidor las sustituye por un hash bcrypt en el primer inicio de sesion de cada
usuario. Las cuentas creadas desde el formulario de registro se guardan siempre con hash.


5. FUNCIONALIDADES
------------------
- Registro, inicio y cierre de sesion (sesion de servidor con express-session: vive en el servidor y el navegador solo guarda la cookie de sesion).
- Roles alumno y admin con control de acceso en servidor y en la interfaz.
- Catalogo de cursos con busqueda, filtros y ordenacion; detalle de curso.
- CRUD de cursos para el administrador (validacion en cliente y servidor).
- Consulta de docentes (con sus cursos) y de aulas (con los cursos asignados).
- Matriculas: alta, consulta, cancelacion y reactivacion, con comprobacion de plazas y
  duplicados dentro de una transaccion con bloqueo de la fila del curso.
- Panel de administracion: cursos, matriculas del centro y usuarios.
- Diseno responsive con Bootstrap. La pantalla de inicio muestra los cursos disponibles.
- Accesibilidad: ventana propia en el menu (Alt+A) con tamano de fuente, modo oscuro,
  alto contraste y paleta para daltonismo; las preferencias se guardan en el navegador
  (localStorage).


6. ESTRUCTURA DEL PROYECTO
--------------------------
  src/index.js        Punto de entrada: middlewares, sesiones, montaje de routers y errores
  src/config/         db.js (pool de conexiones mysql)
  src/routes/         Un router por recurso: inicio, login, register, cursos, docentes,
                      aulas, matriculas, perfil y admin
  src/DAO/            DAOUsuario, DAODocentes, DAOAulas, DAOCursos y DAOMatriculas: clases
                      que reciben el pool y son el unico acceso a la base de datos
                      (API con callbacks). transaccion.js y ErrorNegocio.js ayudan en las
                      operaciones transaccionales
  src/schemas/        Validaciones con express-validator (usuarios, cursos)
  src/views/          Plantillas EJS; partials header, navbar y footer
  src/public/         css (Bootstrap + estilos propios), js (jQuery y scripts de cada
                      pagina) e img (cursos y docentes)
  aw_practica.sql     Esquema oficial
  aw_datos.sql        Datos iniciales oficiales
  .env.example        Plantilla de configuracion

Librerias: express 5, ejs, mysql, bcrypt, cookie-parser, express-session,
express-validator, morgan y dotenv (nodemon solo en desarrollo).


7. RUTAS PRINCIPALES
--------------------
  GET  /  /cursos  /cursos/:id  /docentes  /aulas
  GET/POST /login   GET/POST /register   GET /logout   GET /perfil
  GET  /matriculas                       (alumno)
  POST /matriculas/nueva                 (alumno, JSON)
  POST /matriculas/cancelar/:id          (propietario o admin, JSON)
  GET  /admin  /admin/cursos  /admin/matriculas[?estado=activa|cancelada]  /admin/usuarios
  POST /admin/cursos/crear | /admin/cursos/editar/:id | /admin/cursos/eliminar/:id  (admin, JSON)


8. PROBLEMAS FRECUENTES
-----------------------
- "No se pudo conectar con MariaDB": MySQL no esta arrancado, o los datos de .env no coinciden.
- "EADDRINUSE": el puerto 3000 esta ocupado; cambiar PORT en .env.
- Las imagenes de cursos y docentes se leen de src/public/img/cursos/cursoNN.png y
  src/public/img/docentes/docenteNN.png (mismas rutas que guarda la base de datos). Si falta una
  foto de docente se muestran sus iniciales.
