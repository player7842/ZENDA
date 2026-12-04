# Trazabilidad y aceptación de las 42 HU

Base funcional E4 `66f0eb177671f3e1c7e67ef1a284904df77ce92c`. Los registros de E3 usan `0d3aef5200f34926a3f4444a5432283ba5012cfd` y los de E4 usan el SHA base. Fecha de ejecución: 2 de diciembre de 2026 en Colombia. El rol operativo se toma del backlog.

**Aceptada local** indica confirmación del responsable en la revisión de E3. **Aceptada en producción** indica que el responsable confirmó el flujo en la web publicada. **Técnica** indica evidencia automatizada o de código con aceptación funcional final pendiente. **Parcial** indica un criterio pendiente. **Pendiente** indica que no se adjuntó evidencia individual. Todo caso fallido o pendiente se reabre en QA si falla al volver a probar.

| HU | Rol | Entrada y resultado esperado | Resultado observado | Estado | Evidencia |
| --- | --- | --- | --- | --- | --- |
| HU-001 | Aprendiz nuevo | Registro institucional y aceptaciones | Suite de integración aprobada; falta correo real en el entorno final | Técnica | [E4](evidencias/e4-f6b2a58fe6.md) |
| HU-002 | Usuario registrado | Acceso demo válido | Autenticación autorizada en E3/E4; pendiente caso externo registrado | Técnica | [E4](evidencias/e4-f6b2a58fe6.md) |
| HU-003 | Usuario registrado | Solicitud y token de recuperación | Respuesta uniforme y token de un solo uso verificados en QA. En producción, el responsable recibió el enlace, cambió la contraseña e inició sesión con la nueva. | Aceptada en producción | [Acta de liberación](../gestion/acta-liberacion-v12.md#validación-en-producción-del-4-de-diciembre-de-2026) |
| HU-004 | Usuario autenticado | Renovar y revocar sesión | Suite de autenticación, CSRF y cookie HttpOnly aprobada | Técnica | [E4](evidencias/e4-f6b2a58fe6.md) |
| HU-005 | Usuario autenticado | Sesión de rol diferente | La suite rechazó accesos fuera del rol | Técnica | [E4](evidencias/e4-f6b2a58fe6.md) |
| HU-006 | Administrador | Gestión de usuarios | No hay ejecución individual vinculada | Pendiente | [Casos funcionales](casos/) |
| HU-007 | Administrador | Solicitar eliminación con historial | La protección del líder y su ficha pasó en la suite | Técnica | [E4](evidencias/e4-f6b2a58fe6.md) |
| HU-008 | Administrador | CSV mixto, vista previa y confirmación | Revisión E3 confirmada por el responsable; suite CSV aprobada | Aceptada local | [E3](informe-verificacion-psi.md#evidencia-y-alcance) |
| HU-009 | Administrador | Gestión de fichas | No hay ejecución individual vinculada | Pendiente | [Casos funcionales](casos/) |
| HU-010 | Administrador | Aprendices en una ficha | No hay ejecución individual vinculada | Pendiente | [Casos funcionales](casos/) |
| HU-011 | Administrador | Reasignar instructor entre fichas | Suite confirmó cierre de asignación y preservación del historial | Técnica | [E4](evidencias/e4-f6b2a58fe6.md) |
| HU-012 | Administrador | Crear, editar, asociar y proteger programa | Revisión E3 confirmada; la suite probó CRUD y protección del vínculo | Aceptada local | [E3](informe-verificacion-psi.md#evidencia-y-alcance) |
| HU-013 | Administrador | Obtener diagnóstico y descargar copia con contraseña. Rechazar ambos accesos con rol aprendiz | En Docker QA se rechazó una contraseña incorrecta y se descargó un `.dump`. El archivo se restauró en PostgreSQL 18 aislado con 18 usuarios, 4 fichas y 4 proyectos. Una sesión de aprendiz recibió HTTP `403` en diagnóstico y respaldo | Aceptada local | [Guía de restauración](../Setup/restauracion-postgresql.md) |
| HU-014 | Aprendiz | Crear proyecto con cupo | Suite confirmó la creación y validación del cupo | Técnica | [E4](evidencias/e4-f6b2a58fe6.md) |
| HU-015 | Aprendiz | Unión por código y ficha | La suite comprobó el cupo y la restricción por ficha | Técnica | [E4](evidencias/e4-f6b2a58fe6.md) |
| HU-016 | Aprendiz | Consulta de mi proyecto | No hay ejecución individual vinculada | Pendiente | [Casos funcionales](casos/) |
| HU-017 | Aprendiz | Cambio de ficha del aprendiz | No hay ejecución individual vinculada | Pendiente | [Casos funcionales](casos/) |
| HU-018 | Aprendiz líder y destinatario | Ofrecer liderazgo, aceptar, rechazar o cancelar | La suite confirmó la cesión por el destinatario activo y los rechazos. Falta vincular una ejecución por interfaz | Técnica | [E4](evidencias/e4-f6b2a58fe6.md) |
| HU-019 | Aprendiz | Crear carpeta con nombre y fase válidos | La suite comprobó fase y pertenencia | Técnica | [E4](evidencias/e4-f6b2a58fe6.md) |
| HU-020 | Aprendiz | Cargar archivos y consultar por rol | E3 aprobó límites, descargas y revisión manual; S3 queda como deuda de producción | Aceptada local | [E3](informe-verificacion-psi.md#evidencia-y-alcance) |
| HU-021 | Aprendiz | Consulta de evidencias y fases | No hay ejecución individual vinculada | Pendiente | [Casos funcionales](casos/) |
| HU-022 | Aprendiz | Reemplazar, consultar historial y retirar | E3 comprobó concurrencia, dos versiones, persistencia y retiro | Aceptada local | [E3](informe-verificacion-psi.md#evidencia-y-alcance) |
| HU-023 | Instructor | Evaluar y conservar historial | Suite aprobó evaluación, historial y permisos | Técnica | [E4](evidencias/e4-f6b2a58fe6.md) |
| HU-024 | Instructor | Aprobar carpeta en bloque | Suite aprobó cascada y rechazó instructor fuera de la ficha | Técnica | [E4](evidencias/e4-f6b2a58fe6.md) |
| HU-025 | Aprendiz | Recalcular progreso por evaluación | Suite de cascada y progresos aprobada | Técnica | [E4](evidencias/e4-f6b2a58fe6.md) |
| HU-026 | Instructor | Asociar observación a evidencia | Caso de integración aprobado | Técnica | [E4](evidencias/e4-f6b2a58fe6.md) |
| HU-027 | Aprendiz | Consulta de observaciones | No hay ejecución individual vinculada | Pendiente | [Casos funcionales](casos/) |
| HU-028 | Líder de grupo | Crear tarea con fechas | Suite valida fecha y el flujo de tareas | Técnica | [E4](evidencias/e4-f6b2a58fe6.md) |
| HU-029 | Aprendiz | Avanzar tarea como responsable | Suite comprobó autorización y transiciones | Técnica | [E4](evidencias/e4-f6b2a58fe6.md) |
| HU-030 | Líder de grupo | Confirmar una tarea o marcarla incompleta | La suite validó liderazgo y concurrencia; la interfaz del líder ya ofrece ambas acciones. Falta evidencia manual del candidato | Técnica | [E4](evidencias/e4-f6b2a58fe6.md) |
| HU-031 | Aprendiz | Tablero y progreso de tareas | No hay ejecución individual vinculada | Pendiente | [Casos funcionales](casos/) |
| HU-032 | Usuario autenticado | Paneles de resumen por rol | No hay ejecución individual vinculada | Pendiente | [Casos funcionales](casos/) |
| HU-033 | Instructor o coordinador | Detectar 15 días sin actividad real | Integración de HU-033 aprobada; falta alcance del panel por navegador | Técnica | [E4](evidencias/e4-f6b2a58fe6.md) |
| HU-034 | Aprendiz o instructor | Generar PDF desde el flujo de impresión | Revisión manual E3 confirmada; pendiente evidencia individual para revisión externa | Aceptada local | [E3](informe-verificacion-psi.md#evidencia-y-alcance) |
| HU-035 | Instructor o coordinador | Exportar Excel por ficha y rol | Revisión E3 confirmada y suite de exportación y alcance aprobada | Aceptada local | [E3](informe-verificacion-psi.md#evidencia-y-alcance) |
| HU-036 | Instructor | Crear y editar lista manual por ficha | Ejecutor E3 verificó edición, permisos y protección de ítem | Aceptada local | [E3](informe-verificacion-psi.md#evidencia-y-alcance) |
| HU-037 | Instructor | Importar, exportar y copiar a ficha autorizada | Revisión E3 confirmada y suite Excel/copia aprobada | Aceptada local | [E3](informe-verificacion-psi.md#evidencia-y-alcance) |
| HU-038 | Instructor | Evaluar ítem dos veces y consultar vigencia | E3 comprobó historial y aislamiento por ficha | Aceptada local | [E3](informe-verificacion-psi.md#evidencia-y-alcance) |
| HU-039 | Visitante | Consultar páginas legales y gestionar preferencias | Las cuatro páginas y sus enlaces de registro ya existen. El candidato añade el pie legal a las pantallas públicas directas | Pendiente de prueba en navegador | [Acta](../gestion/acta-liberacion-v12.md) |
| HU-040 | Usuario autenticado | Tema e interfaz del panel | La barra lateral se compacta en escritorio. Las listas administrativas agrupan acciones y se mejoró el contraste del texto secundario. Falta comprobar los cuatro roles en claro, oscuro y móvil | Parcial | [Casos funcionales](casos/) |
| HU-041 | Aprendiz | Mensajes guiados | Guías en estados sin proyecto y sin evidencia, descartables durante la sesión de la pestaña. Pendiente de prueba en navegador | Pendiente de prueba en navegador | [Casos funcionales](casos/) |
| HU-042 | Visitante | Acceder desde la portada pública | Home integrada previamente en develop; falta evidencia de aceptación sobre el SHA final | Técnica | [Acta](../gestion/acta-liberacion-v12.md) |

**Aceptación local respaldada por el registro disponible: 10/42 = 23.81 %.** Este indicador se actualiza al incorporar evidencia individual según el [plan de pruebas](plan-de-pruebas.md). La aprobación externa y el despliegue se registran en el [acta](../gestion/acta-liberacion-v12.md).

## Revisión visual de HU-040

La [bitácora visual](../../CAMBIOS_VISUAL_ZENDA.md) documenta estos recorridos en Chrome. Cuando el registro indica el ancho sin identificar el tema, se conserva la evidencia del recorrido y queda pendiente comprobar ese ancho en claro y oscuro.

| Rol | Escritorio claro | Escritorio oscuro | Móvil claro | Móvil oscuro | Evidencia reutilizable |
| --- | --- | --- | --- | --- | --- |
| Administrador | Pendiente | Pendiente | Pendiente | Pendiente | Alta con teclado a 1920 × 1080. Sistema a 390 px y acciones de ficha a 320 y 390 px sin desbordamiento registrado. |
| Aprendiz | Pendiente | Pendiente | Pendiente | Pendiente | Historial de versiones, retorno del foco, carga múltiple y cesión entre dos cuentas. |
| Instructor | Pendiente | Pendiente | Pendiente | Pendiente | Apertura y cierre de diálogos anidados en móvil. Descarga y vista previa de Excel y reintento de evaluación. |
| Coordinación | Pendiente | Pendiente | Pendiente | Pendiente | Acceso a fichas, asignación de un instructor y generación del PDF de grupos. |

En cada combinación, comprobar la legibilidad del panel, la navegación y el recorrido principal del rol. En móvil, comprobar que se pueda acceder a las acciones sin desbordamiento horizontal de la página. Registrar navegador, ancho, tema, SHA y resultado.
