# RF-012 — Gestión de programas de formación

<!--
  ¿Qué? Requisito funcional que define: gestión de programas de formación.
  ¿Para qué? Documentar formalmente el comportamiento que el sistema debe ofrecer.
  ¿Impacto? Las fichas dependen de un programa; sin gestión, el catálogo solo se cambia desde la base de datos.
-->

---

## Identificación

| Campo | Valor |
| --- | --- |
| **ID** | RF-012 |
| **Nombre** | Gestión de programas de formación |
| **Módulo** | Administración |
| **Prioridad** | Media |
| **Estado** | Implementado en `feat/hu-012-programas` |
| **Historia asociada** | HU-012 |
| **Fecha** | Octubre 2026 |

---

## Descripción

El administrador puede crear, editar, eliminar y listar programas de formación con código único y nombre desde el panel de Programas.

---

## Entradas

| Campo | Tipo | Obligatorio | Validaciones |
| --- | --- | --- | --- |
| `codigo_programa` | Número | Al crear o editar | Entero positivo único |
| `nombre_programa` | Texto | Al crear o editar | Máximo 220 caracteres |
| `password` | Texto | Al crear, editar o eliminar | Contraseña del administrador autenticado |

---

## Proceso

1. El administrador completa el formulario.
2. El backend verifica la contraseña del administrador y valida los datos de la operación.
3. Guarda, edita o elimina el programa. Impide eliminar programas con fichas y protege el código y el registro de ADSO.
4. Devuelve el listado actualizado.

---

## Salidas

| Escenario | Código HTTP | Respuesta |
| --- | --- | --- |
| Programa creado | 201 | Programa y listado actualizado |
| Programa editado o eliminado | 200 | Programa y listado actualizado |
| Código duplicado, datos inválidos o contraseña faltante | 400 | Mensaje del error |
| Contraseña incorrecta | 401 | Mensaje del error |
| Programa inexistente | 404 | Mensaje del error |
| Borrado con fichas o intento de cambiar el código o eliminar ADSO | 409 | Mensaje del error |

---

## Endpoints asociados

| Método | Ruta | Auth requerida | Descripción |
| --- | --- | --- | --- |
| GET | `/api/fichas/programas` | Sí (ADMINISTRADOR) | Lista programas |
| POST | `/api/programas` | Sí (ADMINISTRADOR) | Crea un programa |
| PUT | `/api/programas/:id` | Sí (ADMINISTRADOR) | Edita un programa |
| DELETE | `/api/programas/:id` | Sí (ADMINISTRADOR) | Elimina un programa |

---

## Reglas de negocio

- **RN-028** — Confirmación con contraseña.

Detalle en [`reglas-de-negocio.md`](../reglas-de-negocio.md).

---

## Verificación

Consulta la [prueba manual de HU-012](../HUs/HU-012_gestion_de_programas_de_formacion.md#prueba-manual-con-datos-locales).
