const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const DAOMatriculas = require('../DAO/DAOMatriculas');
const daoM = new DAOMatriculas(pool);

function responderError(res, err, mensajeGenerico) {
    if (err.estado) {
        return res.status(err.estado).json({ success: false, message: err.message });
    }
    console.error(mensajeGenerico + ':', err.message);
    return res.status(500).json({ success: false, message: mensajeGenerico });
}

// Página "Mis matrículas"
router.get('/matriculas', (req, res) => {
    if (!req.session.userId) {
        return res.redirect('/login?siguiente=' + encodeURIComponent(req.originalUrl));
    }
    if (req.session.rol === 'admin') {
        return res.redirect('/admin/matriculas');
    }

    daoM.getMatriculasByUsuario(req.session.userId, (err, matriculas) => {
        if (err) {
            return res.status(500).render('error', {
                title: 'Error',
                message: 'No se han podido cargar tus matrículas'
            });
        }
        res.render('matriculas', { title: 'Mis matrículas', matriculas });
    });
});

// Crear (o reactivar) una matrícula
router.post('/matriculas/nueva', (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({ success: false, message: 'Debes iniciar sesión para matricularte' });
    }
    if (req.session.rol !== 'alumno') {
        return res.status(403).json({ success: false, message: 'Solo los alumnos pueden matricularse' });
    }

    const idCurso = Number(req.body.idCurso);
    if (!Number.isInteger(idCurso) || idCurso < 1) {
        return res.status(400).json({ success: false, message: 'Selecciona un curso válido' });
    }

    daoM.matricular(req.session.userId, idCurso, (err, resultado) => {
        if (err) {
            return responderError(res, err, 'No se pudo registrar la matrícula');
        }
        res.status(resultado.reactivada ? 200 : 201).json({
            success: true,
            message: resultado.reactivada ? 'Matrícula reactivada correctamente' : 'Matrícula realizada correctamente',
            idMatricula: resultado.idMatricula,
            reactivada: resultado.reactivada
        });
    });
});

// Cancelar una matrícula (su propietario o un administrador)
router.post('/matriculas/cancelar/:id', (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({ success: false, message: 'Debes iniciar sesión' });
    }
    if (!/^[1-9]\d{0,9}$/.test(req.params.id)) {
        return res.status(400).json({ success: false, message: 'El identificador no es válido' });
    }

    const usuario = { id: req.session.userId, rol: req.session.rol };
    daoM.cancelarMatricula(Number(req.params.id), usuario, (err) => {
        if (err) {
            return responderError(res, err, 'No se pudo cancelar la matrícula');
        }
        res.json({ success: true, message: 'Matrícula cancelada correctamente' });
    });
});

module.exports = router;
