const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const DAODocentes = require('../DAO/DAODocentes');
const daoD = new DAODocentes(pool);

router.get('/docentes', (req, res) => {
    const opciones = {
        incluirContacto: Boolean(req.session.userId),
        incluirInactivos: req.session.rol === 'admin'
    };

    daoD.getDocentes(opciones, (err, docentes) => {
        if (err) {
            return res.status(500).render('error', {
                title: 'Error',
                message: 'No se han podido cargar los docentes'
            });
        }
        res.render('docentes', { title: 'Docentes', docentes });
    });
});

module.exports = router;
