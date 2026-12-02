import express from "express";
import { login, logout, registro, sesion } from "../controllers/auth.js";
import { listarAulas, listarDocentes, listarImagenesCursos, listarTodosLosUsuarios } from "../controllers/catalogos.js";
import { actualizar, crear, detalle, eliminar, listar } from "../controllers/cursos.js";
import { cancelar, crear as crearMatricula, listarPropias, listarTodas } from "../controllers/matriculas.js";
import { requiereAdmin, requiereAlumno, requiereLogin } from "../middleware/auth.js";
import { limitarLogin, limitarRegistro } from "../middleware/limitadores.js";
import {
    validarCurso,
    validarFiltroMatriculas,
    validarIdRuta,
    validarLogin,
    validarMatricula,
    validarRegistro
} from "../middleware/validadores.js";

const router = express.Router();

router.post("/auth/registro", limitarRegistro, validarRegistro, registro);
router.post("/auth/login", limitarLogin, validarLogin, login);
router.post("/auth/logout", logout);
router.get("/auth/sesion", sesion);

router.get("/cursos", listar);
router.get("/cursos/:id", validarIdRuta, detalle);
router.post("/cursos", requiereAdmin, validarCurso, crear);
router.put("/cursos/:id", requiereAdmin, validarIdRuta, validarCurso, actualizar);
router.delete("/cursos/:id", requiereAdmin, validarIdRuta, eliminar);

router.post("/matriculas", requiereAlumno, validarMatricula, crearMatricula);
router.get("/matriculas/mias", requiereAlumno, listarPropias);
router.get("/matriculas", requiereAdmin, validarFiltroMatriculas, listarTodas);
router.patch("/matriculas/:id/cancelar", requiereLogin, validarIdRuta, cancelar);

router.get("/docentes", listarDocentes);
router.get("/aulas", listarAulas);
router.get("/imagenes/cursos", requiereAdmin, listarImagenesCursos);
router.get("/usuarios", requiereAdmin, listarTodosLosUsuarios);

router.use((req, res) => {
    res.status(404).json({ error: "Recurso no encontrado" });
});

export default router;
