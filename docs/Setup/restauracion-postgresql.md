# Restauración de PostgreSQL y evidencias · candidato v12

Requisitos del ensayo: Docker Desktop con motor Linux, Node 22.23.3, Git y espacio para dump y tar. El script utiliza un proyecto Compose aislado de demostración, migraciones 002–008 y bases nuevas para origen, restauración y pruebas.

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

La restauración comprobada tardó 8 segundos en el ensayo [f6b2a58fe6](../Testing/evidencias/e4-f6b2a58fe6.md). Para producción, constituir un respaldo coherente en una ventana de mantenimiento, guardar PostgreSQL y los objetos del mismo punto, probar en destino aislado y autorizar una conmutación solo después de verificar operaciones por rol. S3 queda como deuda de producción del alcance actual. El panel y las credenciales de producción requieren permisos del operador.

Revisión externa pendiente: seguir esta guía desde un entorno limpio, registrar hora, SHA, tiempos, resultado y observaciones en el [acta](../gestion/acta-liberacion-v12.md).
