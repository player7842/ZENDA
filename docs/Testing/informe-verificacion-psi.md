# Informe de verificación PSI · candidato v12

## Evidencia y alcance

- **E3.** SHA `0d3aef5200f34926a3f4444a5432283ba5012cfd`. Docker QA aprobó el ensayo de archivos y lista. Evidencia 7, ítem 1, marca `QA E3 7cd85e98-fcaf-48a7-b105-b7d23a82938a`. El responsable confirmó en conversación el cierre de la revisión manual de imágenes, CSV, programas, PDF/Excel y copia de listas. [Registro E3](https://chatgpt.com/library?file_id=libfile_b4e25068b23c8191a6787838fa9c9fe1&account_id=personal).
- **E4.** SHA `66f0eb177671f3e1c7e67ef1a284904df77ce92c`. Windows con Docker, 2 de diciembre de 2026 hora Colombia. Restauración técnica en 8 s y 139 de 139 pruebas. [Registro E4](evidencias/e4-f6b2a58fe6.md).
- **Aceptación local con evidencia disponible:** 9/42 HU con confirmación funcional registrada. Las demás tienen evidencia técnica, parcial o están pendientes de vincular a aceptación. [Trazabilidad completa](aceptacion-hu-v12.md).

### Métricas y criterios PSI

| Medición | Resultado | Decisión |
| --- | --- | --- |
| Cobertura global de líneas backend | 73,76 %; 139/139 pruebas en la corrida E5 a5e807c413 (d76989e) | Verificado |
| Cobertura de autenticación y evaluación | Autenticación: 533/602 líneas (88,53 %). Evaluación: 149/206 líneas (72,33 %) en evaluarEvidencia, aprobarCarpeta y evaluarItemLista | Ambos alcances cumplen el mínimo de 60 %. Reportes en .cache/qa/e5/cobertura/informe/ |
| RNF de compatibilidad por entorno, PNF-C05 | E3 levantó los servicios con API 4001 y web 8081 usando la configuración QA y ejecutó los casos | Verificado en Docker local. Revisar navegador y versión final en E6 |
| Recuperación | E4: 8 s. Repetición E5 a5e807c413: 10 s, 2 fichas consultadas por API y 2 de 2 versiones verificadas | Tiempo de ensayo medido. El RTO/RPO productivo requiere medición con datos y entorno representativos |
| Postman | 20 solicitudes, 38 de 40 aserciones aprobadas en la corrida inicial. Las dos fallidas correspondían a una solicitud con itemId vacío. El responsable confirmó que, al configurar itemId=1, la evaluación devolvió HTTP 201 y la consulta de avance pasó | Aprobada tras la repetición puntual |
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
| H-02 · Secreto JWT de respaldo | Arranque exige el secreto | Al iniciar el backend de ensayo con JWT_SECRET vacío, el proceso informó que faltaba el secreto y terminó con código 1 | Cerrado en ensayo E5 |
| H-03 · URL fija de correo | Enlace usa origen aprobado | Tras corregir las credenciales SMTP de ensayo, Gmail recibió el correo de recuperación y el enlace abrió el formulario Nueva contraseña en http://localhost:8085/reset-password. Las capturas del responsable evidencian la recepción y el origen correcto. El ensayo inicial permitió identificar el rechazo SMTP 535 5.7.8 | Cerrado en ensayo E5 |
| H-04 · CORS abierto | Origen permitido recibe CORS; otro, denegado | Suite auth-csrf aprobó ambos escenarios | Cerrado en ensayo |
| H-05 · Longitud en registro | Contraseña inválida rechazada | POST de registro con contraseña de 4 caracteres respondió HTTP 400 e indicó un mínimo de 8 | Cerrado en ensayo E5 |
| H-06 · Evaluación sobrescrita | Dos calificaciones conservan historial | Integración de cascada e historial y ensayo de versiones aprobados | Cerrado en ensayo |
| H-07 · Reasignación borra historial | Asignación anterior queda preservada | Caso HU-011 aprobado en integración E4 | Cerrado en ensayo |
| H-08 · Observación sin vínculo | Acepta evidencia autorizada | Caso HU-026 aprobado | Cerrado en ensayo |
| H-09 · Catálogo duplicado | Una ruta de lectura del catálogo protegida por rol | Postman E5: GET /api/fichas/programas devolvió HTTP 200 con 3 programas al administrador y HTTP 403 al aprendiz («Acceso denegado: se requieren permisos de administrador»). El router contiene una sola declaración GET de programas | Cerrado en ensayo E5 |
| H-10 · Mensajes informales | Mensajes claros y consistentes | Postman E5: contraseña incorrecta, HTTP 401 («Credenciales incorrectas, intenta de nuevo»); evaluación fuera de la ficha, HTTP 403 («Esta evidencia no está a tu cargo»). H-05 confirmó HTTP 400 con mensaje de mínimo 8 caracteres | Cerrado en ensayo E5 |
| H-11 · Seed con proyecto General | Datos demo separados y flujos válidos | Consulta de la base demo E5: 4 grupos generales, 0 proyectos en grupos generales; el grupo de trabajo 6 tiene el proyecto 2 con 5 fases | Cerrado en ensayo E5 |
| H-12 · Dockerfiles inconsistentes | Construye y arranca en Compose | E3 y E4 construyeron con servicios funcionales | Cerrado en ensayo |
| H-13 · Token de acceso en localStorage | Sesión breve y mecanismo de renovación seguro | El candidato anterior mostró zenda-token en localStorage y la cookie zenda_refresh con HttpOnly y Secure. La corrección retira el token y el perfil del almacenamiento persistente y restaura la sesión con la cookie. Pasaron cuatro pruebas del cliente, el build y el lint. Con ambos contenedores de E5 en estado Healthy, Chrome mostró la ausencia de zenda-token y zenda-user, POST /api/auth/refresh devolvió HTTP 200 tras recargar y el responsable confirmó que el acceso al panel pidió iniciar sesión después de salir | Cerrado en ensayo E5 |
| H-14 · Dependencia de correo en frontend | nodemailer solo en backend | Los manifiestos del candidato ubican nodemailer en backend | Cerrado por inspección |
| H-15 · CRLF mezclados | Formato y LF según reglas | Prettier aprobó el alcance de CI y la consulta del índice Git no encontró entradas i/crlf ni i/mixed | Cerrado en ensayo E5 |
| H-16 · Versiones con rangos | Dependencias y lockfile fijados | Los manifiestos de backend y frontend usan versiones exactas. Build E5 completó con capas de instalación congelada en caché; el ensayo backend E4 ejecutó la instalación congelada | Cerrado en ensayo E5 |

Revalidación E5 ejecutada por el responsable el 2 de diciembre de 2026, hora Colombia, en el candidato d76989e. [Salida de Bash de E5](https://chatgpt.com/library?file_id=libfile_0986969e612081918452bae04482067b&account_id=personal).

### Dos ciclos con evidencia de corrección

1. **E3 · Arranque local.** El intento inicial falló porque el puerto 4000 estaba ocupado. La configuración de ensayo usó 4001/8081 y la corrida posterior terminó con los dos casos funcionales aprobados. Evidencia E3 arriba.
2. **E4 · Suite PostgreSQL.** En `fcb608e204`, 136/139 pruebas aprobaron. Las tres fallidas exigían loopback. El ajuste `66f0eb1` ejecuta la suite en el espacio de red de PostgreSQL. En `f6b2a58fe6` pasó 139/139. Evidencia E4 arriba.

H-06 y H-07 conservan su diagnóstico histórico y prueba de regresión en verde. Los dos ciclos anteriores aportan registros observados de fallo, corrección y reejecución.

### Cinco casos de aceptación y decisión de alcance de E5

| Caso | Qué debe hacer el evaluador | Evidencia disponible | Resultado interno |
| --- | --- | --- | --- |
| AC-01 | Entrar como aprendiz y comprobar que una ruta de instructor se rechaza | Suite de roles y autenticación E4 | Aprobado según el responsable |
| AC-02 | Cargar, reemplazar y descargar versiones; consultar de nuevo tras reinicio | E3 y E4 verificaron el flujo | Aprobado según el responsable |
| AC-03 | Crear una lista manual, evaluar dos veces y comprobar el último resultado | E3 verificó vigencia e historial | Aprobado según el responsable |
| AC-04 | Previsualizar un CSV y confirmar solo filas válidas | E3 y suite de integración E4 | Aprobado según el responsable |
| AC-05 | Exportar Excel de una ficha asignada y comprobar rechazo desde otra ficha | E3 y suite integracion E4 | Aprobado según el responsable |

El responsable ejecutó los cinco casos desde un segundo equipo con Docker QA y confirmó que aprobaron. El 2 de diciembre de 2026 autorizó cerrar E5 con esa validación interna y prescindir de la aceptación independiente y del ensayo cronometrado en E5. La [decisión de alcance consta en el acta](../gestion/acta-liberacion-v12.md).
