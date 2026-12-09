const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const DAOCursos = require('../DAO/DAOCursos');
const DAOMatriculas = require('../DAO/DAOMatriculas');
const daoC = new DAOCursos(pool);
const daoM = new DAOMatriculas(pool);

// Ventana principal: cursos disponibles
router.get('/', (req, res) => {
    daoC.getCursosActivos((err, cursos) => {
        if (err) {
            console.error('Error al obtener los cursos:', err);
            return res.status(500).render('error', {
                title: 'Error',
                message: 'No se han podido cargar los cursos'
            });
        }

        if (req.session.rol !== 'alumno') {
            return res.render('index', { title: 'Inicio', cursos, matriculados: [] });
        }

        daoM.getIdsCursosMatriculados(req.session.userId, (err, matriculados) => {
            if (err) {
                console.error('Error al obtener las matrículas:', err);
                return res.status(500).render('error', {
                    title: 'Error',
                    message: 'No se han podido cargar tus matrículas'
                });
            }
            res.render('index', { title: 'Inicio', cursos, matriculados });
        });
    });
});

module.exports = router;
