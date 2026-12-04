# Diagramas de ZENDA en producción

Corte ejecutado `v12.0.0` (backend `5a58c41`). Se representan los flujos relevantes de la entrega. Los nombres de tablas o rutas se toman del código y las migraciones 002–011.

## Contexto y despliegue

~~~mermaid
flowchart TB
    U["Cuatro roles académicos"] --> V["Vercel · SPA React"]
    V -->|"HTTPS · JSON o archivo"| R["Render · API Express en Docker"]
    R -->|"SQL por TLS"| N[("Neon · PostgreSQL")]
    R -->|"S3 por HTTPS"| S[("Supabase · bucket privado")]
    R -->|"HTTPS transaccional"| B["Brevo · correo"]
~~~

Vercel publica desde el repositorio personal. Render construye desde el original y ejecuta el migrador con el CMD del Dockerfile. Los binarios permanecen en Supabase y la aplicación controla las descargas. En Compose los objetos usan el volumen local.

## Componentes de aplicación

~~~mermaid
flowchart TB
    P["Páginas y paneles por rol"] --> A["Cliente HTTP · frontend/src/api.js"]
    A --> R["Rutas y middlewares Express"]
    R --> C["Controladores por dominio"]
    C --> S["Servicios de cascada y almacenamiento"]
    C --> D["Pool PostgreSQL"]
    S --> D
~~~

`frontend/src/App.jsx` define rutas públicas y protegidas. `backend/src/app.js` monta la API, CORS, límites y manejo de errores. Para seguir un contrato, consultar [API](../Referencia-Tecnica/api-endpoints.md) y la [matriz de permisos](../Requisitos/matriz-permisos.md).

## Dominio académico y modelo relacional

~~~mermaid
erDiagram
    programas ||--o{ fichas : agrupa
    fichas ||--o{ grupos : organiza
    usuarios ||--o{ integrantes_grupo : participa
    grupos ||--o{ integrantes_grupo : contiene
    usuarios ||--o{ instructor_ficha : recibe_asignacion
    fichas ||--o{ instructor_ficha : asigna
    grupos ||--o{ proyectos : vincula
    proyectos ||--o{ fases : contiene
    fases ||--o{ carpetas : organiza
    carpetas ||--o{ evidencias : recibe
    usuarios ||--o{ evidencias : entrega
    evidencias ||--o{ evidencia_versiones : conserva
    evidencias ||--o{ evaluaciones : registra
    fichas ||--o{ listas_chequeo : tiene
    listas_chequeo ||--o{ lista_chequeo_items : define
    grupos ||--o{ lista_chequeo_evaluaciones : recibe
    lista_chequeo_items ||--o{ lista_chequeo_evaluaciones : califica
~~~

Las cardinalidades son una vista del dominio y omiten restricciones particulares. `Database/schema.sql` y las migraciones son la fuente para claves únicas, nulabilidad y borrado. Los objetos de evidencia conservan su clave en PostgreSQL. Las vistas de versiones vigentes se crean en la migración 007.

## Actividad de entrega y revisión

~~~mermaid
flowchart TB
    P["Aprendiz abre una carpeta"] --> S["Selecciona archivo o enlace"]
    S --> V{"¿Datos y permisos válidos?"}
    V -->|Sí| G["API registra evidencia y versión"]
    V -->|No| E["Interfaz muestra el mensaje de error"]
    G --> R["Instructor de la ficha revisa"]
    R --> C["API actualiza estados de carpeta y fase"]
    E --> S
~~~

La revisión corresponde al instructor asignado. El equipo consulta el resultado y corrige conforme al estado y a los permisos del recurso.

## Entrega de archivo y compensación

~~~mermaid
sequenceDiagram
    actor A as Aprendiz
    participant R as API Express
    participant N as PostgreSQL
    participant S as Supabase S3
    A->>R: POST /api/aprendiz/proyectos/carpetas/:carpetaId/archivo
    R->>R: Valida tamaño, extensión y MIME
    R->>N: Abre transacción y verifica grupo activo
    R->>S: Guarda el objeto con clave generada
    R->>N: Registra evidencia y recalcula estados
    alt Registro confirmado
        R-->>A: 201 al crear o 200 al reemplazar
    else Falla la operación
        R->>N: Revierte y verifica el catálogo
        R->>S: Intenta retirar el objeto si corresponde
        R-->>A: Respuesta de error
    end
~~~

La descarga usa `GET /api/aprendiz/proyectos/evidencias/:id/archivo` con sesión, según el ámbito y la versión solicitada.

## Sesión y correo de recuperación

~~~mermaid
sequenceDiagram
    actor U as Usuario
    participant A as API Express
    participant P as PostgreSQL
    participant B as Brevo
    U->>A: Solicita recuperación por correo
    A->>P: Busca cuenta activa
    opt Cuenta activa
        A->>P: Registra hash del token temporal
        A->>B: Envía el enlace público
    end
    A-->>U: Respuesta uniforme
    U->>A: Presenta token y nueva contraseña
    A->>P: Valida, cambia credencial y marca uso
    A-->>U: Resultado del restablecimiento
~~~

Al iniciar sesión el token de acceso queda en memoria del cliente y el refresco se rota mediante cookie HttpOnly. La API rechaza solicitudes fuera del rol o del ámbito autorizado.

## Estados de carpeta y fase

~~~mermaid
stateDiagram-v2
    [*] --> Pendiente
    Pendiente --> EnRevision: se registra evidencia
    EnRevision --> Aprobada: todas aprobadas
    EnRevision --> Desaprobada: existe rechazo
    Aprobada --> EnRevision: cambia el conjunto evaluable
    Desaprobada --> EnRevision: nueva entrega o evaluación
~~~

Se muestra el recorrido usual. La cascada **recalcula** el estado a partir de evidencias y carpetas vigentes. Las funciones de `002_semana2.sql` y los servicios de cascada gobiernan las transiciones reales.

## Mapa de procesos

~~~mermaid
flowchart TB
    A["Gestión de ficha y asignaciones"] --> B["Formación de equipo y proyecto"]
    B --> C["Entrega y seguimiento"]
    C --> D["Evaluación y retroalimentación"]
    D --> E["Reportes y supervisión"]
    QA["QA, CI, liberación y recuperación"] --> C
    QA --> E
~~~

La vista de actividades documenta el proceso aplicado. El [BPMN conceptual](bpmn.md) se conserva como evidencia del diseño formativo.
