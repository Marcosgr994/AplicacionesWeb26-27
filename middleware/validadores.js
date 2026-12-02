import { body, param, query, validationResult } from "express-validator";
import { EXPRESION_CLAVE, EXPRESION_IMAGEN, REQUISITOS_CLAVE, esFechaValida } from "../utils/validaciones.js";

function comprobar(req, res, next) {
    const resultado = validationResult(req);
    if (resultado.isEmpty()) return next();
    const errores = {};
    for (const fallo of resultado.array()) {
        if (!errores[fallo.path]) errores[fallo.path] = fallo.msg;
    }
    res.status(400).json({ error: "Revisa los datos del formulario", errores });
}

function textoObligatorio(campo, etiqueta, min, max) {
    return body(campo)
        .isString().withMessage(etiqueta + " es obligatorio").bail()
        .trim()
        .notEmpty().withMessage(etiqueta + " es obligatorio").bail()
        .isLength({ min, max }).withMessage(etiqueta + " debe tener entre " + min + " y " + max + " caracteres");
}

function textoOpcional(campo, etiqueta, max) {
    return body(campo)
        .optional({ values: "falsy" })
        .isString().withMessage(etiqueta + " no es válido").bail()
        .trim()
        .isLength({ max }).withMessage(etiqueta + " no puede superar los " + max + " caracteres");
}

function correo() {
    return body("email")
        .isString().withMessage("El correo electrónico es obligatorio").bail()
        .trim().toLowerCase()
        .notEmpty().withMessage("El correo electrónico es obligatorio").bail()
        .isLength({ max: 150 }).withMessage("El correo electrónico no tiene un formato válido").bail()
        .isEmail().withMessage("El correo electrónico no tiene un formato válido");
}

export const validarRegistro = [
    textoObligatorio("nombre", "El nombre", 2, 100),
    correo(),
    body("password")
        .isString().withMessage("La contraseña es obligatoria").bail()
        .notEmpty().withMessage("La contraseña es obligatoria").bail()
        .matches(EXPRESION_CLAVE).withMessage(REQUISITOS_CLAVE),
    body("confirmacion")
        .isString().withMessage("Repite la contraseña").bail()
        .notEmpty().withMessage("Repite la contraseña").bail()
        .custom((valor, { req }) => valor === req.body.password).withMessage("Las contraseñas no coinciden"),
    comprobar
];

export const validarLogin = [
    correo(),
    body("password")
        .isString().withMessage("La contraseña es obligatoria").bail()
        .notEmpty().withMessage("La contraseña es obligatoria"),
    comprobar
];

export const validarCurso = [
    body("nombre")
        .isString().withMessage("El nombre es obligatorio").bail()
        .trim()
        .notEmpty().withMessage("El nombre es obligatorio").bail()
        .isLength({ max: 100 }).withMessage("El nombre no puede superar los 100 caracteres"),
    textoOpcional("descripcion", "La descripción", 2000),
    textoOpcional("horario", "El horario", 100),
    body("id_docente").isInt({ min: 1 }).withMessage("Selecciona un docente").toInt(),
    body("id_aula").isInt({ min: 1 }).withMessage("Selecciona un aula").toInt(),
    body("fecha_inicio").custom(esFechaValida).withMessage("Indica una fecha de inicio válida"),
    body("fecha_fin")
        .custom(esFechaValida).withMessage("Indica una fecha de fin válida").bail()
        .custom((valor, { req }) => !esFechaValida(req.body.fecha_inicio) || valor >= req.body.fecha_inicio)
        .withMessage("La fecha de fin no puede ser anterior a la de inicio"),
    body("plazas").isInt({ min: 1, max: 1000 }).withMessage("Las plazas deben ser un número entero entre 1 y 1000").toInt(),
    body("imagen")
        .optional({ values: "falsy" })
        .isString().withMessage("La imagen no es válida").bail()
        .trim()
        .custom(valor => valor === "" || EXPRESION_IMAGEN.test(valor))
        .withMessage("La imagen debe ser una ruta relativa válida (img/cursos/archivo.png)"),
    body("estado")
        .optional({ values: "falsy" })
        .isIn(["activo", "inactivo"]).withMessage("El estado debe ser activo o inactivo"),
    comprobar
];

export const validarIdRuta = [
    param("id").isInt({ min: 1 }).withMessage("El identificador no es válido").toInt(),
    comprobar
];

export const validarMatricula = [
    body("id_curso").isInt({ min: 1 }).withMessage("Selecciona un curso").toInt(),
    comprobar
];

export const validarFiltroMatriculas = [
    query("estado").optional({ values: "falsy" }).isIn(["activa", "cancelada"]).withMessage("El estado debe ser activa o cancelada"),
    comprobar
];
