import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdir, open, rm, writeFile } from 'node:fs/promises';
import { dirname, extname, isAbsolute, join } from 'node:path';

const tipos = {
  'application/pdf': { tipo: 'Documento', extensiones: ['.pdf'] },
  'image/jpeg': { tipo: 'Imagen', extensiones: ['.jpg', '.jpeg'], formato: 'JPEG' },
  'image/png': { tipo: 'Imagen', extensiones: ['.png'], formato: 'PNG' },
  'video/mp4': { tipo: 'Video', extensiones: ['.mp4'] },
};
function error(status, message) {
  return Object.assign(new Error(message), { status });
}

export const nuevaClaveEvidencia = () => 'evidencias/' + randomUUID();

function almacenEnVolumen(raiz) {
  if (!raiz || !isAbsolute(raiz)) {
    throw error(503, 'Configura una ruta absoluta para el volumen de evidencias');
  }
  const ruta = (clave) => {
    if (!/^evidencias\/[\da-f-]{36}$/.test(clave)) throw error(503, 'Clave de evidencia inválida');
    return join(raiz, clave);
  };
  return {
    async guardar(clave, bytes) {
      const archivo = ruta(clave);
      await mkdir(dirname(archivo), { recursive: true, mode: 0o700 });
      await writeFile(archivo, bytes, { flag: 'wx', mode: 0o600 });
    },
    retirar: (clave) => rm(ruta(clave), { force: true }),
    async leer(clave) {
      const archivo = await open(ruta(clave), 'r');
      return { Body: archivo.createReadStream() };
    },
  };
}

let clienteS3;
export async function abrirAlmacen() {
  const { EVIDENCE_STORAGE_DRIVER: driver, EVIDENCE_STORAGE_DIR: raiz } = process.env;
  if (driver === 'filesystem') return almacenEnVolumen(raiz);
  if (driver && driver !== 's3') throw error(503, 'Almacenamiento de evidencias no configurado');

  const { S3_BUCKET: bucket, S3_REGION: region, S3_ENDPOINT: endpoint } = process.env;
  if (!bucket || !region)
    throw error(503, 'Almacenamiento de evidencias pendiente de configuración');
  if (endpoint && new URL(endpoint).protocol !== 'https:') {
    throw error(503, 'El endpoint del almacenamiento debe usar HTTPS');
  }

  const sdk = await import('@aws-sdk/client-s3');
  clienteS3 ??= new sdk.S3Client({ region, endpoint, forcePathStyle: Boolean(endpoint) });
  const enviar = (comando) => clienteS3.send(comando, { abortSignal: AbortSignal.timeout(20000) });
  return {
    guardar: (clave, bytes, mime) =>
      enviar(
        new sdk.PutObjectCommand({ Bucket: bucket, Key: clave, Body: bytes, ContentType: mime }),
      ),
    retirar: (clave) => enviar(new sdk.DeleteObjectCommand({ Bucket: bucket, Key: clave })),
    leer: (clave) => enviar(new sdk.GetObjectCommand({ Bucket: bucket, Key: clave })),
  };
}

function ejecutarConArchivo(programa, argumentos, bytes, maxBuffer) {
  return new Promise((resolve, reject) => {
    const child = execFile(
      programa,
      argumentos,
      { encoding: 'buffer', maxBuffer, timeout: 12000, windowsHide: true },
      (err, salida) => (err ? reject(err) : resolve(salida)),
    );
    child.stdin.on('error', (err) => {
      if (err.code !== 'EPIPE') reject(err);
    });
    child.stdin.end(bytes);
  });
}

export async function prepararArchivo(bytes, nombre) {
  if (!Buffer.isBuffer(bytes) || !bytes.length) throw error(400, 'Elige un archivo con contenido');
  if (bytes.length > 10 * 1024 * 1024) throw error(413, 'El archivo supera 10 MiB');
  let mime;
  try {
    const salida = await ejecutarConArchivo('file', ['-b', '--mime-type', '-'], bytes, 4096);
    mime = salida.toString().trim();
  } catch {
    throw error(503, 'El verificador de archivos no está disponible');
  }
  const tipo = Object.hasOwn(tipos, mime) ? tipos[mime] : null;
  if (!tipo || !tipo.extensiones.includes(extname(nombre).toLowerCase())) {
    throw error(400, 'El tipo de archivo y su extensión deben coincidir');
  }
  if (tipo.formato) {
    try {
      const formato = tipo.formato + ':-';
      const reducido = await ejecutarConArchivo(
        'magick',
        [
          '-regard-warnings',
          formato + '[0]',
          '-auto-orient',
          '-strip',
          '-resize',
          '1920x1920>',
          formato,
        ],
        bytes,
        12 * 1024 * 1024,
      );
      if (reducido.length && reducido.length < bytes.length) bytes = reducido;
    } catch (err) {
      if (err.code === 'ENOENT') throw error(503, 'El procesador de imágenes no está disponible');
      throw error(400, 'No se pudo procesar la imagen');
    }
  }
  return { bytes, mime, tipo: tipo.tipo };
}
