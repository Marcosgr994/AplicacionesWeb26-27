import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derivar = promisify(scrypt);
const LONGITUD_CLAVE = 64;
const PREFIJO = "scrypt$";

export async function generarHash(clave) {
    const sal = randomBytes(16);
    const derivada = await derivar(clave, sal, LONGITUD_CLAVE);
    return PREFIJO + sal.toString("base64") + "$" + derivada.toString("base64");
}

export function estaCifrada(almacenada) {
    return typeof almacenada === "string" && almacenada.startsWith(PREFIJO);
}

function resumen(texto) {
    return createHash("sha256").update(texto).digest();
}

export async function verificarClave(clave, almacenada) {
    if (!estaCifrada(almacenada)) {
        return timingSafeEqual(resumen(clave), resumen(String(almacenada)));
    }
    const partes = almacenada.slice(PREFIJO.length).split("$");
    if (partes.length !== 2) return false;
    const sal = Buffer.from(partes[0], "base64");
    const esperada = Buffer.from(partes[1], "base64");
    const derivada = await derivar(clave, sal, esperada.length);
    return timingSafeEqual(derivada, esperada);
}

export const HASH_SIN_USUARIO = await generarHash(randomBytes(16).toString("hex"));
