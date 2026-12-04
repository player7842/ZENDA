# Copias de seguridad, restauración y migración

![Encabezado ZENDA CGMLTI](../Recursos/encabezado-zenda.png)

**D3 · PostgreSQL y evidencias privadas**

## 1. Qué protege cada copia

| Componente | Método | Validación |
| --- | --- | --- |
| Catálogo PostgreSQL | `pg_dump` en formato custom. Conservar fuera de Git. | Validar catálogo con `pg_restore --list`, hash y restauración aislada. |
| Objetos de evidencia | Copiar objetos del bucket privado e inventario de claves y tamaños vinculados al mismo corte. | Comparar inventario, contenido y versiones desde la API. |
| Configuración | Inventario de variables y acceso a un gestor de secretos autorizado. | Revisar que cada ambiente apunte a sus servicios. |

La copia descargada del panel **Administrador → Sistema** contiene PostgreSQL. Las evidencias físicas requieren copia de objetos por separado. Para coherencia entre ambos, tomar un corte controlado sin escrituras de entrega durante la captura, o usar un procedimiento equivalente verificado por el operador.

## 2. Controles antes y después

1. Definir operador, fuente aprobada, fecha y ambiente. Usar conexión directa TLS y un cliente pg_dump compatible con la versión del servidor. Mantener contraseñas fuera de comandos compartidos y del Git.
2. Guardar el dump con nombre fechado, verificar que se puede listar y registrar SHA-256. Registrar el inventario S3 en el mismo corte.
3. Restaurar únicamente en una base aislada vacía, apuntar a un espacio de objetos aislado y comprobar esquema, conteos y relaciones. Descargar la versión vigente y una histórica por HTTP y comparar hashes con el inventario de origen.

~~~bash
pg_dump --format=custom --file=zenda-previo.dump --dbname="$ZENDA_ORIGEN"
pg_restore --list zenda-previo.dump
pg_restore --exit-on-error --no-owner --no-privileges --dbname="$ZENDA_DESTINO_QA" zenda-previo.dump
~~~

Las variables del ejemplo se preparan en la sesión del operador. Verificar visualmente que `ZENDA_DESTINO_QA` apunta a una base aislada antes de ejecutar la restauración.

## 3. Migración y reversión

Preparar un respaldo previo y ejecutar las migraciones 002–011 en el ensayo. Comparar conteos y vínculos de proyecto/grupo, integrantes y fichas de instructor. En producción, Render ejecuta `backend/scripts/migrar.js` antes de iniciar la API. Revisar logs y confirmar escritura, lectura y permisos con un conjunto de prueba. Para revertir, volver a la aplicación compatible o restaurar coordinadamente en destino aislado y conmutar con aprobación.

## 4. Evidencia y métricas

E4 probó restauración integrada de catálogo y dos versiones con cotejo de hashes en 8 s sobre el entorno local documentado. E5 registró 10 s en otro ensayo. En Neon se verificaron conteos y relaciones sobre copia aislada. El responsable confirmó la restauración operativa, pero el acta carece de una medición de RTO/RPO de producción. La operación debe definir frecuencia, retención y objetivos en función del volumen y criticidad.

Fuente: [guía de restauración](https://github.com/player7842/ZENDA/blob/main/docs/Setup/restauracion-postgresql.md) y [acta](https://github.com/player7842/ZENDA/pull/38).
