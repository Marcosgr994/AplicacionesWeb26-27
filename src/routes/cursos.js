const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const DAOCursos = require('../DAO/DAOCursos');
const DAOMatriculas = require('../DAO/DAOMatriculas');
const daoC = new DAOCursos(pool);
const daoM = new DAOMatriculas(pool);

function errorPagina(res, estado, titulo, mensaje) {
    return res.status(estado).render('error', { title: titulo, message: mensaje });
}

function cargarMatriculados(req, callback) {
    if (req.session.rol !== 'alumno') {
        return callback(null, []);
    }
    daoM.getIdsCursosMatriculados(req.session.userId, callback);
}

// Catálogo de cursos
router.get('/cursos', (req, res) => {
    const esAdmin = req.session.rol === 'admin';
    const obtener = esAdmin ? daoC.getAllCursos.bind(daoC) : daoC.getCursosActivos.bind(daoC);

    obtener((err, cursos) => {
        if (err) {
            return errorPagina(res, 500, 'Error', 'No se han podido cargar los cursos');
        }
        cargarMatriculados(req, (err, matriculados) => {
            if (err) {
                return errorPagina(res, 500, 'Error', 'No se han podido cargar tus matrículas');
            }
            res.render('cursos', { title: 'Cursos', cursos, matriculados });
        });
    });
});

// Detalle de un curso
router.get('/cursos/:id', (req, res, next) => {
    if (!/^[1-9]\d{0,9}$/.test(req.params.id)) return next();

    daoC.getCursoById(req.params.id, (err, curso) => {
        if (err) {
            return errorPagina(res, 500, 'Error', 'No se ha podido cargar el curso');
        }
        if (!curso || (curso.estado !== 'activo' && req.session.rol !== 'admin')) {
            return errorPagina(res, 404, 'Curso no encontrado', 'El curso que buscas no existe.');
        }
        cargarMatriculados(req, (err, matriculados) => {
            if (err) {
                return errorPagina(res, 500, 'Error', 'No se han podido cargar tus matrículas');
            }
            res.render('curso', { title: curso.nombre, curso, matriculados });
        });
    });
});

module.exports = router;
