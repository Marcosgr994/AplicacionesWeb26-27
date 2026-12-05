import express from "express";
import { controlarAcceso } from "../middleware/auth.js";

const router = express.Router();

const paginas = [
    { ruta: "/", vista: "index", titulo: "Inicio", pagina: "inicio", scripts: ["matriculacion.js", "tarjeta-curso.js", "inicio.js"], acceso: "publico" },
    { ruta: "/cursos", vista: "cursos", titulo: "Cursos", pagina: "cursos", scripts: ["matriculacion.js", "tarjeta-curso.js", "cursos.js"], acceso: "publico" },
    { ruta: "/docentes", vista: "docentes", titulo: "Docentes", pagina: "docentes", scripts: ["docentes.js"], acceso: "publico" },
    { ruta: "/aulas", vista: "aulas", titulo: "Aulas", pagina: "aulas", scripts: ["aulas.js"], acceso: "publico" },
    { ruta: "/matriculas", vista: "matriculas", titulo: "Mis matrículas", pagina: "matriculas", scripts: ["matriculacion.js", "matriculas.js"], acceso: "alumno" },
    { ruta: "/perfil", vista: "perfil", titulo: "Perfil", pagina: "perfil", scripts: [], acceso: "login" },
    { ruta: "/accesibilidad", vista: "accesibilidad", titulo: "Accesibilidad", pagina: "accesibilidad", scripts: ["accesibilidad.js"], acceso: "publico" },
    { ruta: "/login", vista: "login", titulo: "Iniciar sesión", pagina: "login", scripts: ["formularios.js", "auth.js"], acceso: "invitado" },
    { ruta: "/registro", vista: "registro", titulo: "Crear cuenta", pagina: "registro", scripts: ["formularios.js", "auth.js"], acceso: "invitado" },
    { ruta: "/admin", vista: "admin", titulo: "Administración", pagina: "admin", scripts: [], acceso: "admin" },
    { ruta: "/admin/cursos", vista: "admin-cursos", titulo: "Gestión de cursos", pagina: "admin", scripts: ["formularios.js", "admin-cursos.js"], acceso: "admin" },
    { ruta: "/admin/matriculas", vista: "admin-matriculas", titulo: "Matrículas", pagina: "admin", scripts: ["matriculacion.js", "admin-matriculas.js"], acceso: "admin" },
    { ruta: "/admin/usuarios", vista: "admin-usuarios", titulo: "Usuarios", pagina: "admin", scripts: ["admin-usuarios.js"], acceso: "admin" }
];

for (const { ruta, vista, titulo, pagina, scripts, acceso } of paginas) {
    router.get(ruta, controlarAcceso(acceso), (req, res) => {
        res.render(vista, { titulo, pagina, scripts });
    });
}

router.get("/cursos/:id", (req, res, next) => {
    if (!/^[1-9]\d{0,9}$/.test(req.params.id)) return next();
    res.render("curso", { titulo: "Detalle del curso", pagina: "cursos", scripts: ["matriculacion.js", "curso.js"], idCurso: req.params.id });
});

export default router;
