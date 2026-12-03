# Manual de usuario · ZENDA v12

Usa la URL que indique el administrador. Para la instalación de ensayo descrita en E3, abre `http://localhost:8081`. El panel se abre de acuerdo con el rol de tu cuenta. Cada procedimiento explica qué se puede comprobar con datos de ensayo.

## Visitante y cuenta

1. En la portada, elige **Registrarse** para crear una cuenta de aprendiz. Usa el correo institucional, el documento y los campos obligatorios. Revisa las páginas legales y da las aceptaciones solicitadas.
2. Verifica tu correo antes de intentar iniciar sesión. La entrega del mensaje depende de la configuración de correo del entorno.
3. Si ya tienes cuenta, elige **Iniciar sesión**. Para recuperar el acceso, usa **Olvidé mi contraseña** y el enlace recibido.
4. Las opciones de privacidad, términos, cookies y tratamiento de datos están disponibles en la app pública. Usa **Cerrar sesión** al terminar.

## Aprendiz · /aprendiz

| Quiero | Cómo hacerlo | Qué comprobar |
| --- | --- | --- |
| Crear un proyecto o unirme | En el panel, crea el proyecto con los datos requeridos o registra el código del grupo de tu ficha | El grupo y las fases aparecen en tu panel |
| Gestionar tareas | El líder crea y asigna. El responsable cambia el avance. El líder confirma o devuelve una tarea finalizada | El tablero refleja el nuevo estado y el porcentaje |
| Subir y revisar una evidencia | Abre **Fases**, entra a una carpeta y agrega un archivo admitido o un enlace. Revisa el historial cuando haya reemplazos | El archivo descarga con tu sesión y aparece la versión vigente |
| Cambiar una evidencia | Reemplázala con un archivo o enlace, o solicita el retiro si el estado lo permite | Queda el historial. Si hay un conflicto, recarga para consultar la versión vigente |
| Ceder el liderazgo | Si eres líder, envía la solicitud a un integrante activo del grupo. El destinatario acepta o rechaza | El liderazgo se transfiere cuando se acepta. Si se rechaza, el líder puede intentar con otro integrante |

Los archivos se prueban con el almacenamiento configurado en el entorno. El candidato de ensayo admite PDF, JPEG, PNG y MP4, con máximo de 10 MiB. Si aparece error de permiso, revisa la ficha, tu pertenencia al grupo o la versión antes de repetir.

## Instructor · /instructor

1. Entra a **Mis fichas** y selecciona una ficha asignada. Abre el proyecto y revisa una carpeta y sus evidencias.
2. Descarga la evidencia, revisa la versión y registra una evaluación. Si cambió mientras la revisabas, recarga antes de registrar un nuevo resultado.
3. En **Lista de chequeo**, crea o edita la lista, importa o exporta Excel y copia a una ficha asignada que tenga la lista vacía. Para evaluar, abre el avance, elige un grupo activo de la ficha y registra el resultado.
4. Exporta el reporte Excel desde la ficha autorizada. Para PDF usa la impresión disponible y comprueba el resultado antes de guardarlo.

## Coordinador · /coordinador

1. Selecciona la ficha o el proyecto del programa autorizado.
2. Consulta el avance, los estados y las alertas académicas. Revisa el filtro de la pantalla antes de interpretar cifras o generar el reporte.
3. Exporta Excel si la opción está disponible para el ámbito seleccionado. Si una ficha no aparece, solicita al administrador que revise la vinculación.

## Administrador · /admin

1. Gestiona usuarios, fichas, instructores y programas. En operaciones que piden confirmación, autentícate con tu contraseña.
2. Para CSV, carga primero la vista previa, corrige las filas inválidas y confirma las válidas. Revisa el resultado antes de volver a enviar.
3. Revisa dependencias antes de eliminar una ficha, programa o cuenta. Cuando la operación protege el historial, comprueba las opciones de desactivación.
4. El respaldo y restauración del candidato son procedimientos operativos. Usa la [guía técnica](../Setup/restauracion-postgresql.md) para el ensayo.

## Capturas para la entrega

Las capturas se incorporan cuando haya acceso al candidato desplegado y se pueda registrar su SHA. Para cada pantalla, identificar fecha, rol de ensayo y resultado. Las capturas de Vercel, Render y Neon se aplazaron según el acuerdo del equipo. El [informe PSI](../Testing/informe-verificacion-psi.md) conserva la evidencia técnica local disponible.
