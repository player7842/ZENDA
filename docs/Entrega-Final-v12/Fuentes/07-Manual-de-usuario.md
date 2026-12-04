# Manual de usuario

![Encabezado ZENDA CGMLTI](../Recursos/encabezado-zenda.png)

**D4 · Operación del aplicativo web por rol**

## 1. Alcance

Esta guía acompaña a aprendices, instructores, coordinadores y administradores del CGMLTI desde el ingreso hasta la consulta del resultado de una entrega. Conserva los nueve apartados del Manual de Usuario ZENDA revisado por el instructor. Las imágenes de navegación proceden de sus páginas 10 a 12 y muestran la edición anterior.

## 2. Conocimientos previos

Ten a mano el correo de tu cuenta y conoce tu ficha o programa. Para una entrega necesitas identificar la fase, la carpeta y el archivo o enlace que verá el instructor. Para una evaluación necesitas una ficha asignada y la versión que vas a calificar.

## 3. Equipo y acceso

Utiliza un navegador actualizado en un computador o teléfono con conexión a internet. Puedes probar el acceso abriendo la página inicial y alternando el tema. Para subir una evidencia, el navegador debe poder leer el archivo elegido. Para recuperar tu contraseña necesitas acceso al buzón registrado.

## 4. Política de seguridad

Usa tu propia cuenta y cierra sesión al salir de un equipo compartido. El enlace de recuperación es personal. Verifica el grupo y la carpeta antes de entregar material académico. Las autorizaciones dependen del rol y de la asignación del usuario.

## 5. Ingreso al sistema

Entra a [ZENDA](https://zenda-flax.vercel.app/). Elige **Iniciar sesión** e ingresa tus datos. El portal abre el panel que corresponde a tu cuenta. Si eres aprendiz nuevo, utiliza **Registrarse**, completa los campos y revisa tu correo para confirmar la cuenta. Para olvidos de contraseña, selecciona **Olvidé mi contraseña**. La pantalla confirma que recibió tu solicitud. Usa el enlace más reciente, disponible por 15 minutos, y vuelve a iniciar sesión con la nueva clave.

## 6. Mapa de navegación

Identifica el nombre de tu panel y usa el menú para abrir el área de trabajo. Las siguientes capturas son recortes del manual revisado. Se conserva la zona útil para reconocer la navegación y se omiten las identificaciones de cuenta. Las cifras ilustran aquella sesión.

![Panel de aprendiz. Captura de referencia del Manual de Usuario ZENDA, página 10.](../Recursos/panel-aprendiz.png)

![Panel de instructor. Captura de referencia del Manual de Usuario ZENDA, página 11.](../Recursos/panel-instructor.png)

![Panel de coordinador. Captura de referencia del Manual de Usuario ZENDA, página 11.](../Recursos/panel-coordinador.png)

![Panel de administrador. Captura de referencia del Manual de Usuario ZENDA, página 12.](../Recursos/panel-administrador.png)

## 7. Funciones del sistema

### 7.1 Aprendiz

1. En **Mi proyecto**, crea un proyecto o ingresa el código que comparta el equipo de tu ficha.
2. Abre **Fases**, entra en la fase y carpeta que correspondan, y carga una evidencia admitida. Usa PDF, JPEG, PNG o MP4 de hasta 10 MiB, o agrega un enlace cuando el flujo lo permita.
3. Comprueba que la evidencia aparece y descárgala desde allí. Si tienes permiso, registra una nueva versión y revisa el historial. Una evidencia aprobada tiene restricciones de reemplazo.
4. Consulta observaciones y tareas. Si eres líder, asigna tareas y confirma o devuelve el trabajo. Puedes solicitar la cesión del liderazgo a un integrante activo, quien debe responder a la solicitud.

**Comprobar una entrega.** Selecciona la carpeta del proyecto, abre la evidencia y verifica autor, versión y resultado visibles. Si corriges un archivo, entra al historial después de guardar. Si cambias de grupo o ficha, comprueba el contexto antes de cargar otra entrega.

**Ceder el liderazgo.** Selecciona a un integrante activo del mismo grupo. Mientras la solicitud está pendiente, el líder conserva sus funciones. Si el destinatario rechaza, puedes elegir a otro integrante. Al aceptar, ambos deben comprobar las acciones disponibles en su panel.

### 7.2 Instructor

1. En **Mis fichas**, selecciona una ficha asignada. Abre un proyecto y revisa las carpetas y archivos.
2. Comprueba la versión antes de evaluar. Registra el resultado o la observación desde la pantalla correspondiente.
3. Usa **Lista de chequeo** para administrar ítems y evaluar grupos. Importa o exporta Excel y copia la lista a una ficha elegible cuando corresponda.
4. Usa el reporte de la ficha dentro de tu ámbito. Si la opción de descarga o evaluación no está disponible, comprueba la asignación y el estado.

**Evaluar con trazabilidad.** Abre una entrega de una ficha asignada, descarga la versión a revisar, registra el resultado y vuelve al historial para comprobar a qué entrega corresponde. Si otro usuario la reemplazó mientras estaba abierta, actualiza el panel y vuelve a revisar la versión vigente.

**Copiar la lista de chequeo.** Elige una ficha de destino asignada cuya lista esté vacía. Verifica sus ítems antes de evaluar a un grupo. Para conservar un reporte en PDF, revisa la vista de impresión del navegador.

### 7.3 Coordinador

1. Abre el panel y elige el programa, ficha o proyecto disponible.
2. Revisa avance, alertas y grupos. Comprueba los filtros antes de interpretar cifras.
3. Usa las acciones de seguimiento, asignación y reporte que el ámbito autorizado permita.

**Investigar una alerta.** Identifica el programa y la ficha que estás consultando. Desde el proyecto, contrasta la alerta con las entregas y las observaciones. Si una ficha está ausente, solicita revisar la asignación antes de interpretar la ausencia como falta de avance.

### 7.4 Administrador

1. Usa las secciones de usuarios, fichas y programas para administrar catálogos y asignaciones. Las confirmaciones sensibles solicitan tu contraseña.
2. En carga CSV, inspecciona la vista previa y corrige filas rechazadas antes de confirmar.
3. En **Sistema**, consulta diagnóstico y descarga una copia de PostgreSQL cuando tengas autorización. La copia de archivos se gestiona aparte por operación.

**Importar sin duplicar.** Revisa el resultado de la vista previa y las filas rechazadas. Confirma la operación, consulta los usuarios registrados y corrige únicamente lo que siga pendiente.

**Comprobar un respaldo.** Desde Sistema, guarda el archivo en una ubicación autorizada. La comprobación técnica la realiza operación en un entorno aislado según el documento 06. Las evidencias privadas se respaldan por separado.

## 8. Mesa de ayuda

Si un problema persiste, informa al responsable de soporte de tu ficha. Indica tu rol, la hora, la sección, la acción, el mensaje y si puedes repetir el fallo. Si adjuntas una captura, oculta tus datos personales y los de terceros. El equipo técnico puede cruzar la hora con los registros del backend. No se ha consignado un canal público ni un horario de atención aprobado.

## 9. Mensajes de error y recuperación

| Situación | Qué hacer |
| --- | --- |
| No recibo el enlace | Verifica el correo registrado y la carpeta de no deseado. Solicita un enlace nuevo si ya expiró. |
| No aparece una ficha o proyecto | Comprueba el rol y pide al administrador revisar tu asignación activa. |
| La entrega rechaza el archivo | Confirma formato, extensión, tamaño y permisos. Si persiste, registra hora, acción y mensaje. |
| Me pide iniciar sesión al volver | Inicia sesión de nuevo. Tras cerrar sesión, las rutas protegidas vuelven al acceso. |

**Ejemplo de seguimiento.** Después de subir un archivo, abre la evidencia desde el proyecto y comprueba que puedes descargarla. Si aparece «No se pudo completar la entrega», verifica primero si ya figura en el historial antes de volver a enviarla.

**Glosario.** La ficha identifica una cohorte de formación. La fase organiza una parte del proyecto. La carpeta reúne entregas. Una versión registra una entrega sucesiva de la misma evidencia. La lista de chequeo contiene los criterios que usa el instructor para evaluar.
