# RF-018 — Cesión de liderazgo

El sistema registra la cesión voluntaria en un grupo de proyecto activo. Aplica **RN-008** y **RN-030** y conserva las solicitudes resueltas para el historial.

| Método y ruta | Actor | Entrada y resultado |
| --- | --- | --- |
| POST `/api/grupos/:id/cesiones` | Líder activo | `destinatario_id`. Devuelve 201 con la solicitud pendiente. |
| PATCH `/api/grupos/:id/cesiones/:cesionId` | Destinatario | `accion: aceptar` o `rechazar`. Devuelve 200 y el estado final. |
| PATCH `/api/grupos/:id/cesiones/:cesionId` | Solicitante | `accion: cancelar`. Devuelve 200 y el estado final. |
| GET `/api/aprendiz/proyectos/mio` | Integrante autenticado | Incluye la cesión pendiente para los dos participantes. |

Los datos inválidos devuelven 400. Una acción de otro usuario devuelve 403. Un recurso inexistente devuelve 404. El conflicto de estado, de elegibilidad o de propuesta duplicada devuelve 409. La aceptación y el cambio de líder se ejecutan en la misma transacción.
