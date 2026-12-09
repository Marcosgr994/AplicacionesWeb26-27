const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { validationResult } = require('express-validator');
const pool = require('../config/db');
const DAOCursos = require('../DAO/DAOCursos');
const DAODocentes = require('../DAO/DAODocentes');
const DAOAulas = require('../DAO/DAOAulas');
const DAOMatriculas = require('../DAO/DAOMatriculas');
const DAOUsuario = require('../DAO/DAOUsuario');
const { cursoValidator } = require('../schemas/cursos');
const daoC = new DAOCursos(pool);
const daoD = new DAODocentes(pool);
const daoA = new DAOAulas(pool);
const daoM = new DAOMatriculas(pool);
const daoU = new DAOUsuario(pool);

const CARPETA_IMAGENES = path.join(__dirname, '..', 'public', 'img', 'cursos');

function requireAdmin(req, res, next) {
    if (!req.session || !req.session.userId) {
        return res.redirect('/login?siguiente=' + encodeURIComponent(req.originalUrl));
    }
    if (req.session.rol !== 'admin') {
        return res.status(403).render('error', {
            title: 'Acceso restringido',
            message: 'Acceso denegado: se requiere rol de administrador'
        });
    }
    next();
}

function requireAdminJson(req, res, next) {
    if (!req.session || !req.session.userId) {
        return res.status(401).json({ success: false, message: 'Debes iniciar sesión' });
    }
    if (req.session.rol !== 'admin') {
        return res.status(403).json({ success: false, message: 'No tienes permisos para realizar esta operación' });
    }
    next();
}

function errorPagina(res, mensaje) {
    return res.status(500).render('error', { title: 'Error', message: mensaje });
}

function responderError(res, err, mensajeGenerico) {
    if (err.estado) {
        return res.status(err.estado).json({ success: false, message: err.message, errors: err.errores || {} });
    }
    if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.errno === 1451) {
        return res.status(409).json({ success: false, message: 'No se puede eliminar un curso con matrículas asociadas' });
    }
    console.error(mensajeGenerico + ':', err.message);
    return res.status(500).json({ success: false, message: mensajeGenerico });
}

function leerDatosCurso(body) {
    return {
        nombre: body.nombre,
        descripcion: body.descripcion || null,
        id_docente: body.id_docente,
        id_aula: body.id_aula,
        fecha_inicio: body.fecha_inicio,
        fecha_fin: body.fecha_fin,
        horario: body.horario || null,
        plazas: body.plazas,
        imagen: body.imagen || null,
        estado: body.estado || 'activo'
    };
}

function comprobarCurso(req, res, next) {
    const errores = validationResult(req);
    if (errores.isEmpty()) return next();
    const campos = {};
    errores.array().forEach(fallo => {
        if (!campos[fallo.path]) campos[fallo.path] = fallo.msg;
    });
    res.status(400).json({ success: false, message: 'Revisa los datos del formulario', errors: campos });
}

// Panel de administrador
router.get('/admin', requireAdmin, (req, res) => {
    daoC.getAllCursos((err, cursos) => {
        if (err) return errorPagina(res, 'No se ha podido cargar el panel');
        daoM.getAllMatriculas('activa', (err, matriculas) => {
            if (err) return errorPagina(res, 'No se ha podido cargar el panel');
            daoU.getAllUsuarios((err, usuarios) => {
                if (err) return errorPagina(res, 'No se ha podido cargar el panel');
                res.render('adminPanel', {
                    title: 'Administración',
                    totalCursos: cursos.length,
                    totalActivos: cursos.filter(curso => curso.estado === 'activo').length,
                    totalMatriculas: matriculas.length,
                    totalUsuarios: usuarios.length
                });
            });
        });
    });
});

// Gestión de cursos
router.get('/admin/cursos', requireAdmin, (req, res) => {
    daoC.getAllCursos((err, cursos) => {
        if (err) return errorPagina(res, 'No se han podido cargar los cursos');
        daoD.getDocentes({ incluirContacto: false, incluirInactivos: false }, (err, docentes) => {
            if (err) return errorPagina(res, 'No se han podido cargar los docentes');
            daoA.getAulas({ incluirInactivas: false }, (err, aulas) => {
                if (err) return errorPagina(res, 'No se han podido cargar las aulas');
                fs.readdir(CARPETA_IMAGENES, (err, archivos) => {
                    const imagenes = (archivos || [])
                        .filter(nombre => /^[A-Za-z0-9_-]+\.(png|jpe?g|webp|gif)$/.test(nombre))
                        .sort()
                        .map(nombre => 'img/cursos/' + nombre);
                    res.render('adminCursos', { title: 'Gestión de cursos', cursos, docentes, aulas, imagenes });
                });
            });
        });
    });
});

router.post('/admin/cursos/crear', requireAdminJson, cursoValidator, comprobarCurso, (req, res) => {
    daoC.addCurso(leerDatosCurso(req.body), (err, curso) => {
        if (err) return responderError(res, err, 'No se pudo crear el curso');
        res.status(201).json({ success: true, message: 'Curso creado correctamente', curso });
    });
});

router.post('/admin/cursos/editar/:id', requireAdminJson, cursoValidator, comprobarCurso, (req, res) => {
    if (!/^[1-9]\d{0,9}$/.test(req.params.id)) {
        return res.status(400).json({ success: false, message: 'El identificador no es válido' });
    }
    daoC.updateCurso(Number(req.params.id), leerDatosCurso(req.body), (err, curso) => {
        if (err) return responderError(res, err, 'No se pudo actualizar el curso');
        res.json({ success: true, message: 'Curso actualizado correctamente', curso });
    });
});

router.post('/admin/cursos/eliminar/:id', requireAdminJson, (req, res) => {
    if (!/^[1-9]\d{0,9}$/.test(req.params.id)) {
        return res.status(400).json({ success: false, message: 'El identificador no es válido' });
    }
    daoC.deleteCurso(Number(req.params.id), (err) => {
        if (err) return responderError(res, err, 'No se pudo eliminar el curso');
        res.json({ success: true, message: 'Curso eliminado correctamente' });
    });
});

// Matrículas del centro
router.get('/admin/matriculas', requireAdmin, (req, res) => {
    const estado = ['activa', 'cancelada'].includes(req.query.estado) ? req.query.estado : '';
    daoM.getAllMatriculas(estado, (err, matriculas) => {
        if (err) return errorPagina(res, 'No se han podido cargar las matrículas');
        res.render('adminMatriculas', { title: 'Matrículas', matriculas, estado });
    });
});

// Usuarios registrados
router.get('/admin/usuarios', requireAdmin, (req, res) => {
    daoU.getAllUsuarios((err, usuarios) => {
        if (err) return errorPagina(res, 'No se han podido cargar los usuarios');
        res.render('adminUsuarios', { title: 'Usuarios', usuarios });
    });
});

module.exports = router;
