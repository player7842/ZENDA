# RF-037 — Importación, exportación y copia de listas

<!--
  ¿Qué? Requisito funcional que define: importación, exportación y copia de listas.
  ¿Para qué? Documentar formalmente el comportamiento que el sistema debe ofrecer.
  ¿Impacto? Ahorra tiempo a los instructores con varias fichas que usan la misma metodología.
-->

---

## Identificación

| Campo | Valor |
| --- | --- |
| **ID** | RF-037 |
| **Nombre** | Importación, exportación y copia de listas |
| **Módulo** | Lista de chequeo |
| **Prioridad** | Media |
| **Estado** | Planificado |
| **Historia asociada** | HU-037 |
| **Fecha** | Octubre 2026 |

---

## Descripción

El sistema debe permitir importar una lista desde un Excel con un asistente de correspondencia de columnas (el instructor indica cuál columna es la fase, el nombre y la descripción), exportarla a Excel y copiarla entre fichas del mismo instructor.

---

## Entradas

| Campo | Tipo | Obligatorio | Validaciones |
| --- | --- | --- | --- |
| Archivo Excel | Archivo `.xlsx` | Sí (importar) | Hasta 512 KiB. Primera hoja de hasta 500 filas de datos y 40 columnas |
| Correspondencia de columnas | Selección | Sí (importar) | Columnas de fase, nombre y descripción |
| `ficha_destino_id` | Número | Sí (copiar) | Ficha a cargo del instructor |

---

## Proceso

1. El instructor sube el Excel y el sistema lee su primera hoja.
2. Muestra una vista previa y pide la correspondencia de columnas.
3. El backend valida las filas y crea los ítems; guarda el archivo original.
4. Para exportar, genera un Excel con los ítems; para copiar, duplica la lista en la ficha destino.

La importación agrega los ítems después de los existentes y guarda los bytes originales en la misma transacción. Si hay filas inválidas, el instructor corrige el archivo antes de guardar. El original se puede descargar desde la lista con los permisos vigentes de la ficha.

La copia conserva las fases, los ítems y su orden. Requiere asignación vigente en origen y destino, y un destino sin ítems. Las evaluaciones y los archivos originales pertenecen a su ficha de origen.

---

## Salidas

| Escenario | Código HTTP | Respuesta |
| --- | --- | --- |
| Importación, exportación o copia exitosa | 200 / 201 | Lista resultante o archivo |
| Archivo o columnas inválidos | 400 | Mensaje del error con las filas rechazadas |

---

## Endpoints asociados

| Método | Ruta | Auth requerida | Descripción |
| --- | --- | --- | --- |
| GET | `/api/instructor/fichas/:id/lista-chequeo` | Sí (INSTRUCTOR) | Lee la lista y referencia los originales |
| POST | `/api/instructor/lista-chequeo/importar/previa` | Sí (INSTRUCTOR) | Lee la primera hoja y valida el mapeo |
| POST | `/api/instructor/lista-chequeo/importar` | Sí (INSTRUCTOR) | Importa desde Excel |
| GET | `/api/instructor/lista-chequeo/:listaId/exportar` | Sí (INSTRUCTOR) | Exporta a Excel |
| GET | `/api/instructor/lista-chequeo/:listaId/archivos/:importacionId` | Sí (INSTRUCTOR) | Descarga el original |
| POST | `/api/instructor/lista-chequeo/:listaId/copiar` | Sí (INSTRUCTOR) | Copia a otra ficha |

---

## Reglas de negocio

- **RN-026** — Lista de chequeo por ficha.

Detalle en [`reglas-de-negocio.md`](../reglas-de-negocio.md).

---

## Cambios frente a la versión v11

- Función nueva. El asistente evita exigir una plantilla única: cada instructor puede traer su propio formato.
