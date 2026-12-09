const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const DAOAulas = require('../DAO/DAOAulas');
const daoA = new DAOAulas(pool);

router.get('/aulas', (req, res) => {
    daoA.getAulas({ incluirInactivas: req.session.rol === 'admin' }, (err, aulas) => {
        if (err) {
            return res.status(500).render('error', {
                title: 'Error',
                message: 'No se han podido cargar las aulas'
            });
        }
        res.render('aulas', { title: 'Aulas', aulas });
    });
});

module.exports = router;
