# Restauración de PostgreSQL y evidencias · candidato v12

Requisitos del ensayo: Docker Desktop con motor Linux, Node 22.23.3, Git y espacio para dump y tar. El script utiliza un proyecto Compose aislado de demostración, las migraciones del Compose actual (002–011) y bases nuevas para origen, restauración y pruebas.

~~~bash
node scripts/verificar-e4.mjs
~~~

Ejecutar desde la raíz del candidato. El guion crea una evidencia demo con dos versiones, respalda SQL y el volumen, restaura ambos, coteja conteos e inventario, consulta la API y compara SHA-256. Después ejecuta el lint y Vitest con PostgreSQL real. Los resultados quedan en `.cache/qa/e4/<marca>/`, con `resultado.json`, `backend-cobertura.log`, el dump y el tar. Los respaldos permanecen fuera de Git.

| Resultado | Qué revisar |
| --- | --- |
| Primer `OK E4` | Restauración SQL, catálogo y dos versiones verificadas por HTTP |
| Segundo `OK E4` | Lint y resultados de la suite backend |
| Falla de Docker | Revisar acceso al motor desde la terminal del operador y repetir |
| Falla en recuperación | Revisar etapa del script, integridad de archivos, entorno y log antes de aplicar otro respaldo |
| Falla de cobertura | Abrir `backend-cobertura.log` y registrar el primer fallo |

La restauración comprobada tardó 8 segundos en el ensayo [f6b2a58fe6](../Testing/evidencias/e4-f6b2a58fe6.md). Para producción, constituir un respaldo coherente en una ventana de mantenimiento, guardar PostgreSQL y los objetos del mismo punto, probar en destino aislado y autorizar una conmutación solo después de verificar operaciones por rol. Producción usa Supabase por S3 y requiere una copia independiente de los objetos. El panel y las credenciales de producción requieren permisos del operador.

Revisión externa pendiente: seguir esta guía desde un entorno limpio, registrar hora, SHA, tiempos, resultado y observaciones en el [acta](../gestion/acta-liberacion-v12.md).

## Copia desde el panel de administración

Con la migración `009_respaldo_administrativo.sql` aplicada, en **Administrador → Sistema** se muestra la conectividad y la fecha de la última copia generada desde la aplicación. Para generar una copia de PostgreSQL, confirma la contraseña de tu cuenta de administrador y descarga el archivo `.dump`.

El backend necesita el cliente `pg_dump` de una versión mayor o igual a la del servidor. La imagen Docker instala PostgreSQL Client 18. Para Neon, el backend necesita una conexión PostgreSQL directa con TLS y acceso de lectura a los datos que respalda. Comprueba el archivo con `pg_restore --list` y ensaya la restauración en una base separada. Los archivos de evidencia en volúmenes o S3 requieren su propio respaldo.

### Ensayo de descarga administrativa · 3 de diciembre de 2026

En el candidato local `3440128`, el responsable confirmó el rechazo de una contraseña incorrecta y la descarga del archivo `.dump` desde el panel de administrador. Se restauró el archivo en `zenda_restaurada` sobre un contenedor separado de PostgreSQL 18 con `pg_restore --exit-on-error`. La consulta posterior devolvió 18 usuarios, 4 fichas y 4 proyectos. El respaldo de ensayo se conserva fuera del repositorio.

En el mismo entorno de ensayo, el responsable inició sesión con el rol `APRENDIZ`. Tanto `GET /api/sistema/diagnostico` como `POST /api/sistema/respaldo` devolvieron HTTP `403` con esa sesión.
