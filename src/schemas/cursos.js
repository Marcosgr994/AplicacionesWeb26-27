const { body } = require('express-validator');

const EXPRESION_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const EXPRESION_IMAGEN = /^img\/cursos\/[A-Za-z0-9_-]+\.(png|jpe?g|webp|gif)$/;

function esFechaValida(valor) {
    if (typeof valor !== 'string' || !EXPRESION_FECHA.test(valor)) return false;
    const fecha = new Date(valor + 'T00:00:00Z');
    return !Number.isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 10) === valor;
}

const cursoValidator = [
    body('nombre')
        .isString().withMessage('El nombre es obligatorio').bail()
        .trim()
        .notEmpty().withMessage('El nombre es obligatorio').bail()
        .isLength({ max: 100 }).withMessage('El nombre no puede superar los 100 caracteres'),

    body('descripcion')
        .optional({ values: 'falsy' })
        .isString().withMessage('La descripción no es válida').bail()
        .trim()
        .isLength({ max: 2000 }).withMessage('La descripción no puede superar los 2000 caracteres'),

    body('horario')
        .optional({ values: 'falsy' })
        .isString().withMessage('El horario no es válido').bail()
        .trim()
        .isLength({ max: 100 }).withMessage('El horario no puede superar los 100 caracteres'),

    body('id_docente').isInt({ min: 1 }).withMessage('Selecciona un docente').toInt(),
    body('id_aula').isInt({ min: 1 }).withMessage('Selecciona un aula').toInt(),

    body('fecha_inicio').custom(esFechaValida).withMessage('Indica una fecha de inicio válida'),

    body('fecha_fin')
        .custom(esFechaValida).withMessage('Indica una fecha de fin válida').bail()
        .custom((valor, { req }) => !esFechaValida(req.body.fecha_inicio) || valor >= req.body.fecha_inicio)
        .withMessage('La fecha de fin no puede ser anterior a la de inicio'),

    body('plazas').isInt({ min: 1, max: 1000 }).withMessage('Las plazas deben ser un número entero entre 1 y 1000').toInt(),

    body('imagen')
        .optional({ values: 'falsy' })
        .isString().withMessage('La imagen no es válida').bail()
        .trim()
        .custom(valor => valor === '' || EXPRESION_IMAGEN.test(valor))
        .withMessage('La imagen debe ser una ruta relativa válida (img/cursos/archivo.png)'),

    body('estado')
        .optional({ values: 'falsy' })
        .isIn(['activo', 'inactivo']).withMessage('El estado debe ser activo o inactivo')
];

module.exports = { cursoValidator };
