# HU-012 — Gestión de programas de formación

<!--
  ¿Qué? Historia de usuario que describe: gestión de programas de formación.
  ¿Para qué? Formalizar la necesidad del administrador: mantener el catálogo de programas al que pertenecen las fichas.
  ¿Impacto? Las fichas dependen de un programa; sin gestión, el catálogo solo se cambia desde la base de datos.
-->

---

## Identificación

| Campo | Valor |
| --- | --- |
| **ID** | HU-012 |
| **Título** | Gestión de programas de formación |
| **Módulo** | Administración |
| **Prioridad** | Media |
| **Estado** | Implementado en `feat/hu-012-programas` |
| **Rol** | Administrador |
| **RF asociado** | RF-012 |
| **Reglas de negocio** | RN-028 |

---

## Historia

**Como** administrador,
**quiero** crear, editar y eliminar programas de formación,
**para** mantener el catálogo de programas al que pertenecen las fichas.

---

## Criterios de aceptación

### CA-012.1 — Crear programa

- **Dado que** estoy en la sección Programas,
- **cuando** ingreso código y nombre del programa,
- **entonces** el programa se crea y queda disponible al crear fichas.

### CA-012.2 — Código duplicado

- **Dado que** ingreso un código que ya existe,
- **cuando** envío el formulario,
- **entonces** veo un mensaje que indica que el código ya existe.

### CA-012.3 — Programa con fichas

- **Dado que** un programa tiene fichas asociadas,
- **cuando** intento eliminarlo,
- **entonces** el sistema lo impide y me indica por qué.

---

## Edición, eliminación y confirmación

- El administrador puede editar el código y el nombre de un programa y eliminarlo si no tiene fichas asociadas.
- Crear, editar y eliminar requieren la contraseña del administrador que inició sesión.
- El programa ADSO admite cambios de nombre. Su código está protegido y el programa no se puede eliminar.

## Prueba manual con datos locales

Inicia ZENDA siguiendo la opción «Sin Docker» del [README](../../../README.md#opción-b--sin-docker). Entra al panel con una cuenta de administrador de la base local de prueba.

1. En **Programas**, pulsa **+** y crea `Prueba HU-012` con el código `991201`. Escribe la contraseña del administrador y comprueba que aparezca en el listado. Si ese código ya existe, elige otro libre para la prueba.
2. Selecciona el programa, pulsa **Editar** y cambia el nombre a `Prueba HU-012 editado`. Conserva el código, confirma con la contraseña y comprueba que se actualice el listado.
3. Intenta crear `Prueba HU-012 duplicado` con el mismo código y confirma con la contraseña. Se debe mostrar «El código del programa ya existe». Cierra el formulario.
4. En **Fichas**, pulsa **Nueva ficha** y elige `Prueba HU-012 editado`. Usa el número de ficha `991202` (u otro libre), jornada **Diurna**, inicio **01/01/2027** y fin **31/12/2027**. Confirma con la contraseña.
5. Vuelve a **Programas** y selecciona el programa de prueba. La ficha debe aparecer en el detalle y **Eliminar** debe estar deshabilitado con el mensaje «No se puede eliminar un programa con fichas asociadas».
6. Para limpiar los datos de prueba, elimina primero la ficha que acabas de crear. Vuelve a **Programas**, elimina el programa de prueba y confirma con la contraseña. Comprueba que desaparezca del listado.
