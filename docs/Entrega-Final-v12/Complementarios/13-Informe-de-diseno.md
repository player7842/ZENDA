# Informe de diseño de ZENDA

![Encabezado ZENDA CGMLTI](../Recursos/encabezado-zenda.png)

**Ficha 3407183 · ADSO · CGMLTI · Corte v12.0.0**

## Problema y decisiones

Aprendices e instructores necesitan identificar qué versión se entregó, a qué grupo pertenece y quién la evaluó. El diseño asigna una identidad a cada entrega y preserva las revisiones. La SPA organiza las pantallas por rol y la API comprueba el ámbito de cada operación. Para explicar el diseño al instructor, recorre un archivo desde el panel de aprendiz hasta su lectura por el instructor de la ficha.

| Decisión | Razón | Comprobación |
| --- | --- | --- |
| React y API Express por separado | El navegador presenta las acciones del rol y la API decide si el usuario puede operar sobre el recurso. | Una cuenta ajena al grupo recibe un rechazo al descargar. |
| PostgreSQL en Neon | Fichas, grupos, participantes, proyectos y evaluaciones requieren relaciones e historial. | Migraciones 002–011 y comparación de vínculos en el ensayo. |
| Binarios privados en Supabase, catálogo en PostgreSQL | Permite versionar la entrega y autorizar cada descarga. | Consulta de versión vigente, historial y descarga tras redespliegue. |
| Contenedor Docker en Render | La API necesita ImageMagick, file y el cliente PostgreSQL junto con Node. | El log confirma arranque y la validación de producción incluye una imagen. |
| Brevo por HTTPS | Verificación de cuenta y recuperación requieren mensajes transaccionales. | Una cuenta registrada recibe el enlace, cambia la clave y puede ingresar. |

## Diseño de interacción, módulos y calidad

El aprendiz organiza el proyecto por fases y carpetas. El instructor revisa la versión entregada y registra la evaluación. Coordinación consulta el avance de su ámbito y administración gestiona los catálogos. Una respuesta de recuperación uniforme protege las direcciones registradas. Una entrega fallida requiere comprobar el historial y los registros del servidor antes de reintentar.

![Despliegue de producción](../Recursos/arquitectura-produccion.png)

Los requisitos, restricciones, componentes, algoritmos, wireframes, glosario y seis diagramas de la propuesta original se conservan en la [transcripción del informe de diseño](Referencias/informe-diseno.md). Para la implementación liberada, consulta el [manual técnico](../Fuentes/02-Manual-tecnico.md), los [diagramas de producción](../../Diagramas/produccion-v12.md) y el [informe de verificación](../Fuentes/09-Informe-final-de-calidad.md).
