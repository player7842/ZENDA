# Guion para la sustentación

![Encabezado ZENDA CGMLTI](../Recursos/encabezado-zenda.png)

**D5 · Demostración integrada y reflexión final**

**Sustentación del 5 de diciembre de 2026 · 15 minutos**

## 1. Secuencia sugerida para 15 minutos

| Minuto | Acción | Evidencia |
| --- | --- | --- |
| 0–2 | Explicar la necesidad del CGMLTI, la aplicación web y los cuatro roles. | [Índice del dossier](../README.md#evidencias-para-los-12-criterios). |
| 2–5 | Seguir una entrega desde la SPA a la API. La API verifica el permiso, PostgreSQL registra metadatos e historial y Supabase conserva el objeto privado. Ubicar Brevo al explicar recuperación de cuenta. | [Arquitectura](../../Diagramas/produccion-v12.md) y [permisos](../../Requisitos/matriz-permisos.md). |
| 5–9 | Aprendiz carga el PDF, registra una segunda versión y abre **Historial**. Instructor ubica la versión en **Proyectos**, la descarga, evalúa y devuelve el control al aprendiz para ver el resultado. Explicar el rechazo de una cuenta ajena con la evidencia del acta. | [Pasos por rol](07-Manual-de-usuario.md#7-funciones-del-sistema) y [validación de producción](../../gestion/acta-liberacion-v12.md#validación-en-producción-del-4-de-diciembre-de-2026). |
| 9–11 | Coordinador consulta **Seguimiento** del mismo proyecto. Administrador muestra **Sistema** y explica diagnóstico, confirmación y copias de datos y objetos. | [Manual de usuario](07-Manual-de-usuario.md) y [estrategia de copias](06-Copias-y-migracion.md). |
| 11–13 | Explicar 42 HU implementadas, 12 con aceptación individual, ensayo E5 y CI de `main`. Mostrar cómo se cerró NoSuchBucket y qué sigue pendiente. | [Informe final de calidad](09-Informe-final-de-calidad.md) y [reporte de defectos](../Complementarios/19-Reporte-de-defectos.md). |
| 13–15 | Cerrar con aprendizajes, límites del alcance y próxima mejora. Cada integrante enlaza su aporte con el recorrido completo y comparte su reflexión. | [Retrospectiva](10-Retrospectiva.md#5-reflexiones-individuales), [acta](12-Acta-de-liberacion.md) y [etiqueta](https://github.com/player7842/ZENDA/tree/v12.0.0). |

## 2. Dominio común para cada integrante

Los cuatro integrantes ensayan la secuencia completa con el mismo proyecto de prueba. En cada ronda cambia quién empieza. Cualquier integrante debe poder retomar desde la última pantalla visible y explicar qué acaba de pasar, qué rol sigue y cómo comprobar el resultado.

Cada persona debe poder explicar los permisos, el historial de versiones, la separación de datos y archivos, la recuperación de cuenta y el procedimiento de respaldo. Al presentar su aporte, usa un caso o documento verificable y concluye con una dificultad, un aprendizaje y una acción de mejora. Las reflexiones en primera persona se incorporan a la [retrospectiva](10-Retrospectiva.md#5-reflexiones-individuales) cuando las entregue su autor.

## 3. Preguntas de control

| Pregunta | Respuesta que debe demostrarse |
| --- | --- |
| ¿Cómo se protege una evidencia? | La API comprueba rol y pertenencia. PostgreSQL guarda catálogo e historial. El bucket es privado y la API descarga con autorización. |
| ¿Por qué se ven SHA distintos en Render y Vercel? | Son repositorios con historiales distintos. El corte comparado contiene los mismos archivos. |
| ¿Qué implica 42/42? | Es implementación declarada. La aceptación individual tiene su propia matriz y el informe distingue ambos indicadores. |
| ¿Qué se respalda? | PostgreSQL y los objetos del mismo corte, más un inventario de configuración. |
| ¿Qué pasó con el fallo de imágenes? | Docker incorpora ImageMagick. El arranque quedó en el Dockerfile y el bucket se ajustó a su identificador real. |

## 4. Preparación para la demo

1. Confirma ambiente, ficha, proyecto y carpeta de ensayo. Prepara dos PDF ficticios, una cuenta por rol y una cuenta de prueba ajena al proyecto para el caso de permiso negativo acordado.
2. Abre una sesión de navegador aislada por rol. Comprueba inicio de sesión, asignaciones, conectividad y visibilidad de la evidencia de prueba antes de empezar.
3. Prepara las [capturas indicadas en el manual](07-Manual-de-usuario.md#10-capturas-que-debe-tomar-el-equipo), el diagrama, el acta y los enlaces de CI. Si falla el acceso en vivo, explica el paso con el registro verificable y señala qué quedó sin ejecutar durante la demo.

Referencias: [ZENDA](https://zenda-flax.vercel.app/), [acta](https://github.com/player7842/ZENDA/pull/38) y [código liberado](https://github.com/player7842/ZENDA/tree/v12.0.0).
