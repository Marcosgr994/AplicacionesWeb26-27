export class ErrorNegocio extends Error {
    constructor(estado, mensaje, errores = {}) {
        super(mensaje);
        this.estado = estado;
        this.errores = errores;
    }
}

export function responderError(res, error, mensajeGenerico) {
    if (error instanceof ErrorNegocio) {
        return res.status(error.estado).json({ error: error.message, errores: error.errores });
    }
    console.error(mensajeGenerico + ":", error.message);
    return res.status(500).json({ error: mensajeGenerico });
}
