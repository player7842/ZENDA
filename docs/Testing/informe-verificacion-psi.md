# Informe de verificación PSI · candidato v12

## Evidencia y alcance

- **E3.** SHA `0d3aef5200f34926a3f4444a5432283ba5012cfd`. Docker QA aprobó el ensayo de archivos y lista. Evidencia 7, ítem 1, marca `QA E3 7cd85e98-fcaf-48a7-b105-b7d23a82938a`. El responsable confirmó en conversación el cierre de la revisión manual de imágenes, CSV, programas, PDF/Excel y copia de listas. [Registro E3](https://chatgpt.com/library?file_id=libfile_b4e25068b23c8191a6787838fa9c9fe1&account_id=personal).
- **E4.** SHA `66f0eb177671f3e1c7e67ef1a284904df77ce92c`. Windows con Docker, 2 de diciembre de 2026 hora Colombia. Restauración técnica en 8 s y 139 de 139 pruebas. [Registro E4](evidencias/e4-f6b2a58fe6.md).
- **Aceptación local con evidencia disponible:** 9/42 HU con confirmación funcional registrada. Las demás tienen evidencia técnica, parcial o están pendientes de vincular a aceptación. [Trazabilidad completa](aceptacion-hu-v12.md).

### Métricas y criterios PSI

| Medición | Resultado | Decisión |
| --- | --- | --- |
| Cobertura global de líneas backend | 73,76 %; 139/139 pruebas | Línea base E4 |
| Cobertura de autenticación y evaluación | Pendiente por alcance; el reporte textual trunca los nombres y no discrimina todas las funciones | Extraer ambos bloques con `coverage-summary.json` e HTML usando el procedimiento del anexo PSI, revisar el umbral ≥60 % por cada alcance |
| RNF de compatibilidad por entorno, PNF-C05 | E3 levantó los servicios con API 4001 y web 8081 usando la configuración QA y ejecutó los casos | Verificado en Docker local. Revisar navegador y versión final en E6 |
| Recuperación | 8 s hasta comprobación por API en la base y archivos demo; 2 de 2 versiones con integridad | Tiempo de ensayo medido. El RTO/RPO productivo requiere medición con datos y entorno representativos |
| Postman | Colección con datos de ensayo parametrizados y aserciones | Pendiente ejecución y exportación del resultado |
| CI remoto del candidato, publicación, capturas de plataforma | Pendientes de E6 o de disponibilidad de acceso | La prueba local conserva su alcance y SHA |

Para repetir la medición por alcance sobre una base demo nueva, aplicar las migraciones hasta 008 y usar la configuración de backend que exige pruebas reales. Ejecutar con los mismos requisitos de red que el guion E4: `NODE_ENV=test`, `REQUIRE_DB=1`, PostgreSQL aislado accesible por loopback y las cuentas demo del seed.

~~~bash
REQUIRE_DB=1 NODE_ENV=test pnpm --dir backend exec vitest run --coverage \
  --coverage.reporter=text-summary --coverage.reporter=json-summary --coverage.reporter=html
~~~

Conservar `backend/coverage/coverage-summary.json` y la carpeta HTML fuera de Git. Autenticación: registrar líneas cubiertas y totales de `authController.js`. Evaluación: extraer en HTML las líneas de `evaluarEvidencia`, `aprobarCarpeta` y `evaluarItemLista`. Sumar líneas cubiertas y ejecutables de las funciones acordadas, y calcular `100 × cubiertas / ejecutables`. La meta se verifica por alcance. Registrar si el equipo añade otras funciones al alcance medido.

### Revisión de hallazgos

La [auditoría v11](hallazgos.md) conserva la condición original. Las verificaciones de la tabla corresponden al candidato E4, salvo donde se indica E3. Las pendientes se prueban en un entorno demo. Por cada nueva corrida registrar fecha, SHA, persona, datos, resultado y enlace.

| Hallazgo | Esperado | Observado o evidencia | Estado |
| --- | --- | --- | --- |
| H-01 · Recuperación enumera usuarios | Respuesta uniforme | Suite seguridad-integridad aprobó el caso de recuperación | Cerrado en ensayo |
| H-02 · Secreto JWT de respaldo | Arranque exige el secreto | Validación de configuración presente; ensayo de arranque sin variable pendiente | Revalidar |
| H-03 · URL fija de correo | Enlace usa origen aprobado | Configuración por entorno vigente; SMTP real pendiente | Revalidar |
| H-04 · CORS abierto | Origen permitido recibe CORS; otro, denegado | Suite auth-csrf aprobó ambos escenarios | Cerrado en ensayo |
| H-05 · Longitud en registro | Contraseña inválida rechazada | Existe validación de registro; guardar caso específico del PSI | Revalidar |
| H-06 · Evaluación sobrescrita | Dos calificaciones conservan historial | Integración de cascada e historial y ensayo de versiones aprobados | Cerrado en ensayo |
| H-07 · Reasignación borra historial | Asignación anterior queda preservada | Caso HU-011 aprobado en integración E4 | Cerrado en ensayo |
| H-08 · Observación sin vínculo | Acepta evidencia autorizada | Caso HU-026 aprobado | Cerrado en ensayo |
| H-09 · Catálogo duplicado | Una ruta pública para leer programas | Catálogo documentado en /api/fichas/programas; revisar inventario de routers en release | Revalidar |
| H-10 · Mensajes informales | Mensajes claros y consistentes | Pendiente revisión manual por roles | Revalidar |
| H-11 · Seed con proyecto General | Datos demo separados y flujos válidos | Suite E4 corrió con seed; falta anexar prueba específica IT-13 | Revalidar |
| H-12 · Dockerfiles inconsistentes | Construye y arranca en Compose | E3 y E4 construyeron con servicios funcionales | Cerrado en ensayo |
| H-13 · Token de acceso en localStorage | Sesión breve y mecanismo de renovación seguro | Refresh HttpOnly y CSRF probados; token de acceso aún en localStorage | Parcial. Revisar política de almacenamiento |
| H-14 · Dependencia de correo en frontend | nodemailer solo en backend | Los manifiestos del candidato ubican nodemailer en backend | Cerrado por inspección |
| H-15 · CRLF mezclados | Formato y LF según reglas | Prettier y controles locales pasaron; confirmar línea base en CI | Revalidar |
| H-16 · Versiones con rangos | Dependencias y lockfile fijados | Instalación con lockfile congelado exitosa en E4; revisión completa de manifiestos en release | Revalidar |

### Dos ciclos con evidencia de corrección

1. **E3 · Arranque local.** El intento inicial falló porque el puerto 4000 estaba ocupado. La configuración de ensayo usó 4001/8081 y la corrida posterior terminó con los dos casos funcionales aprobados. Evidencia E3 arriba.
2. **E4 · Suite PostgreSQL.** En `fcb608e204`, 136/139 pruebas aprobaron. Las tres fallidas exigían loopback. El ajuste `66f0eb1` ejecuta la suite en el espacio de red de PostgreSQL. En `f6b2a58fe6` pasó 139/139. Evidencia E4 arriba.

H-06 y H-07 conservan su diagnóstico histórico y prueba de regresión en verde. Los dos ciclos anteriores aportan registros observados de fallo, corrección y reejecución.

### Cinco casos para aceptación externa

| Caso | Qué debe hacer el evaluador | Evidencia disponible | Resultado externo |
| --- | --- | --- | --- |
| AC-01 | Entrar como aprendiz y comprobar que una ruta de instructor se rechaza | Suite de roles y autenticación E4 | Pendiente |
| AC-02 | Cargar, reemplazar y descargar versiones; consultar de nuevo tras reinicio | E3 y E4 verificaron el flujo | Pendiente |
| AC-03 | Crear una lista manual, evaluar dos veces y comprobar el último resultado | E3 verificó vigencia e historial | Pendiente |
| AC-04 | Previsualizar un CSV y confirmar solo filas válidas | E3 y suite de integración E4 | Pendiente |
| AC-05 | Exportar Excel de una ficha asignada y comprobar rechazo desde otra ficha | E3 y suite integracion E4 | Pendiente |

Usar el [guion de demo](../gestion/guion-demo-v12.md). Registrar quién ejecutó, SHA, hora, datos sintéticos, resultado y enlace. El [acta](../gestion/acta-liberacion-v12.md) recopila la aprobación y verificación de E6.
