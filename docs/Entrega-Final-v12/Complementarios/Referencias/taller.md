# Taller de Actividades ZENDA

**Referencia histórica aportada por el equipo.** Las fechas, tecnologías, metas y capturas corresponden al documento original. Consulta el índice de complementarios para la edición v12.

## Página 1

Taller de Actividades de contextualización e identificación de conocimientos

Hernan Robledo

Omar Gonzalez

Nicolas Aparicio

Leyner Buitrago

3407183

Servicio Nacional de Aprendizaje (SENA)

ADSO

30/10/2026

## Página 2

Actividad 1

Un informe de diseño (especialmente en el ámbito de la ingeniería de software y desarrollo de sistemas) detalla la estructura, componentes, decisiones técnicas y arquitectónicas de una solución antes de su implementación.

Evidencia 1

Elaborar plantilla informe de diseño.docx

Se elaboró el informe de diseño del proyecto ZENDA (archivo Plantilla_informe_de_diseño_ZENDA.docx), diligenciado sobre la plantilla institucional con sus diez secciones:

|  | Sección |  |  | Contenido desarrollado para ZENDA |  |
| --- | --- | --- | --- | --- | --- |
| 1. Portada |  |  | Título, integrantes, SENA, fecha y ciudad (Bogotá) |  |  |
| 2. Control de versiones |  |  | Historial de cambios v1.0 y v1.1 |  |  |
| 3. Introducción y objetivos |  |  | Propósito, alcance (incluye/excluye) y objetivos general y específicos |  |  |
| 4. Requisitos y restricciones |  |  | Reglas de negocio y requisitos no funcionales clave; restricciones de tiempo,<br>equipo, software, infraestructura y normativa |  |  |
| 5. Arquitectura del sistema |  |  | Arquitectura cliente-servidor en capas y diagrama de despliegue con Docker<br>Compose |  |  |
| 6. Diseño de datos |  |  | Modelo entidad-relación, tablas, restricciones e índices en PostgreSQL 16 |  |  |
| 7. Diseño detallado |  |  | Diagramas de secuencia (evaluación de evidencias y sesión) y especificación de<br>módulos |  |  |
| 8. Interfaz de usuario |  |  | Wireframes de baja fidelidad y mapa de navegación por rol |  |  |
| 9. Seguridad y calidad |  |  | Autenticación, control de acceso, manejo de errores y estrategia de pruebas |  |  |
| 10. Conclusiones y anexos |  |  | Conclusiones, glosario y referencias |  |  |

10. Conclusiones y anexos Conclusiones, glosario y referencias

Actividad 2

Un entorno de desarrollo (IDE), es un espacio de trabajo que reúne herramientas para crear, probar y depurar software sin afectar la versión final, e incluye editores, depuradores, control de versiones y servidores locales como XAMPP o Docker.

Evidencia 2

Mencionar los entornos de desarrollo (IDE) utilizados en el proyecto y colocar justificación

 Propósito general: Visual Studio Code. Justificación: el repositorio de ZENDA

combina en un solo proyecto React + Vite (frontend), Node.js + Express (backend), SQL, Docker, YAML y Markdown; un IDE de propósito general con extensiones permite trabajar todo ese stack en una sola herramienta, con extensiones para ESLint, Prettier y Docker alineadas con el lint y el formato que exige el CI. Es ligero, gratuito y multiplataforma, lo que facilita que los cuatro integrantes trabajen igual.  Nativos: No se utilizó un IDE nativo como entorno principal. Justificación: según el

árbol de decisión de la presentación, un IDE nativo se justifica cuando el proyecto

## Página 3

pertenece por completo a un ecosistema cerrado (por ejemplo iOS con Xcode o .NET con Visual Studio); ZENDA es una aplicación web en JavaScript, sin Java, .NET ni desarrollo móvil, por lo que un IDE nativo agregaría consumo de hardware sin aportar ventajas de depuración específicas.  Cloud: No se utilizó un IDE en la nube para escribir el código; los equipos de los

integrantes ejecutan el proyecto en local con Docker. La nube sí interviene en el flujo de trabajo: GitHub aloja el repositorio y las revisiones, GitHub Actions ejecuta la integración continua y el despliegue externo previsto usa servicios en la nube (Render, Vercel y Neon, o un VPS con Docker Compose).  Avanzados: No se adoptó un editor avanzado independiente (Sublime Text,

Notepad++). Justificación: su ventaja es la velocidad en equipos con recursos muy limitados o para ediciones rápidas de scripts, y Visual Studio Code ya cubre esa necesidad con un consumo moderado y un ecosistema de extensiones; mantener un único editor evita diferencias de configuración entre integrantes.

Herramientas complementarias del entorno de desarrollo: Docker Compose (servidores locales de base de datos, migraciones, backend y frontend con un solo comando), PostgreSQL 16 en contenedor, Git y GitHub (control de versiones y pull requests), pnpm 11.24.0 (gestor de paquetes), ESLint, oxlint y Prettier (calidad y formato) y GitHub Actions (integración continua).

Actividad 3

Los estándares de codificación marcan la diferencia. Sientan las bases para un código consistente, sostenible y de alta calidad en todos los proyectos de software. Estos pueden incluir:

• Nomenclatura: Normas para nombrar variables, clases y métodos.

• Organización del código: Estructuración del código en capas para mejorar la legibilidad.

• Buenas prácticas: Estrategias para evitar errores comunes y mejorar la calidad del software.

• Manejo de errores: Técnicas para gestionar errores de manera efectiva en el desarrollo.

• Tecnologías utilizadas: Herramientas y lenguajes recomendados para el desarrollo de software. Estos estándares ayudan a garantizar la calidad del código, facilitando su lectura, análisis y trabajo, y mejorando la eficacia del proceso de desarrollo de software

<https://es.parasoft.com/learning-center/coding-standards/>

## Página 4

Evidencia 3

 Elaborar infografía sobre los estándares de codificación

https://drive.google.com/file/d/1xa--2RofWmU4fk51i- OI9ZC0mOM1j1UQ/view?usp=sharing   Explicar cómo aplicaron estos estándares al proyecto

|  | Estándar |  |  | Cómo se aplicó en ZENDA |  |
| --- | --- | --- | --- | --- | --- |
| Nomenclatura |  |  | Código, base de datos y documentos en español. Tablas en minúscula con guion bajo<br>(integrantes grupo, instructor ficha); restricciones con prefijo chk (validación) y uq<br>_ _ _ _<br>(unicidad); funciones SQL zenda recalcular *; controladores en camelCase<br>_ _<br>(adminController); componentes de React en PascalCase. Ramas fix/… y feat/…, commits<br>con el formato tipo(ámbito): descripción e identificadores trazables HU, RF, RNF, RN y H<br>en la documentación. |  |  |
| Organización del código |  |  | Backend en capas: routes → controllers → services → domain. Las rutas solo conectan,<br>los controladores arman la respuesta, los servicios manejan transacciones y la cascada, y<br>el dominio contiene reglas puras. Frontend organizado por rol (pages/admin, aprendiz,<br>instructor, coordinador). Migraciones numeradas (NNN *.sql) separadas del esquema<br>_<br>base. |  |  |
| Buenas prácticas |  |  | ESLint 9 en el backend, oxlint en el frontend y Prettier en la raíz; dependencias<br>reproducibles con pnpm install --frozen-lockfile; SQL parametrizado y transacciones con<br>FOR UPDATE; .env.example sin secretos reales; helmet, límite de peticiones y CORS con<br>lista blanca; plantilla de pull request y revisión por una persona distinta del autor; CI que<br>ejecuta lint, formato, pruebas y build. |  |  |
| Manejo de errores |  |  | Respuestas JSON { message } con el código HTTP adecuado; validación en tres niveles<br>(frontend, backend y restricciones CHECK de la base de datos); transacciones con<br>reversión ante fallo; mensajes uniformes en la recuperación de contraseña para no<br>revelar si un correo existe; verificación de URL segura en las evidencias; endpoint<br>/api/health y healthcheck de la base de datos. |  |  |
| Tecnologías utilizadas |  |  | Node.js 22, Express 4.22.2, React 19.2, Vite 8.2, Tailwind CSS 4.3, PostgreSQL 16, Docker<br>Compose, Vitest y Supertest para pruebas, y GitHub Actions para la integración continua. |  |  |

<https://drive.google.com/file/d/1xa--2RofWmU4fk51i-OI9ZC0mOM1j1UQ/view?usp=sharing>

## Página 5

Actividad 4

Los flujos básicos de trabajo con sistemas de control de versiones (Git).

El control de flujos en Git se refiere a las estrategias y prácticas utilizadas para gestionar el desarrollo colaborativo de proyectos. Git, como sistema de control de versiones distribuido, permite implementar diferentes flujos de trabajo según las necesidades del equipo y la naturaleza del proyecto.

Flujos de Trabajo Comunes en Git

Flujo de Trabajo Centralizado

Este flujo es ideal para equipos pequeños o aquellos que migran desde sistemas centralizados como Subversion (SVN). Utiliza un único repositorio central donde todos los desarrolladores sincronizan sus cambios. Los desarrolladores clonan el repositorio, realizan cambios localmente y luego los envían al repositorio central con comandos como:

git push origin main

Si hay conflictos, deben resolverse antes de enviar los cambios.

Flujo de Ramas de Funcionalidad

Este flujo aísla el desarrollo de cada funcionalidad en ramas separadas. Cada desarrollador trabaja en su propia rama, lo que evita que el código inestable afecte la rama principal (main). Una vez completada la funcionalidad, la rama se fusiona con main:

git checkout main

git merge feature-branch

Este enfoque es ideal para entornos de integración continua.

## Página 6

Flujo de Gitflow

Gitflow es un modelo estructurado que define ramas específicas para desarrollo, producción y funcionalidades. Incluye ramas como develop para desarrollo continuo y release para preparar versiones. Este flujo es útil para proyectos con ciclos de publicación definidos.

Flujo de Trabajo de Bifurcación

Cada desarrollador tiene un repositorio público y uno local. Los cambios se realizan en el repositorio local y se envían al público. Luego, se solicita al administrador del proyecto que integre los cambios en el repositorio oficial. Este flujo es común en plataformas como GitHub.

Flujo Dictador-Tenientes

Utilizado en proyectos grandes como el kernel de Linux, este flujo delega responsabilidades a "tenientes" que gestionan partes específicas del proyecto. Los cambios se integran jerárquicamente hasta llegar al repositorio principal.

Resolución de Conflictos

Cuando dos desarrolladores realizan cambios en la misma parte del código, Git puede generar conflictos. Estos se resuelven manualmente editando los archivos afectados y utilizando comandos como:

git add <archivo>

git rebase --continue

Si es necesario, se puede abortar el proceso con:

git rebase --abort

Esto asegura un historial limpio y lineal.

## Página 7

Evidencia 4

 Explicar cómo aplicaron control de flujos en Git al proyecto anexar captura de

pantalla del Git

Flujo adoptado: flujo de ramas de funcionalidad con una rama de integración (develop), una versión simplificada de Gitflow sin ramas release ni hotfix, complementada con revisión obligatoria mediante pull request. Se eligió porque el equipo es pequeño (cuatro integrantes), tiene un plazo corto con una fecha de congelación y debe garantizar que cada cambio sea revisado por alguien distinto de su autor.

|  | Rama |  |  | Uso |  |
| --- | --- | --- | --- | --- | --- |
| main |  |  | Rama estable. Recibe el código de develop al congelar la versión (20 de noviembre de<br>2026), donde se crea la etiqueta v12.0.0. |  |  |
| develop |  |  | Rama de integración: contiene el trabajo ya revisado y es la base de todas las ramas de<br>trabajo. |  |  |
| feat/… y fix/… |  |  | Una rama por tarea o historia de usuario, creada desde develop: feat/ para<br>funcionalidades nuevas y fix/ para correcciones. |  |  |

Pasos del flujo:

1. Cada tarea parte del backlog (docs/gestion/backlog.csv, cuyos issues se crean con el script scripts/gestion/crear-issues.ps1).

2. Se crea la rama de trabajo desde develop, se hacen cambios mínimos y focalizados y se registra un commit por tarea con el formato tipo(ámbito): descripción.

3. Se sube la rama y se abre un pull request hacia develop usando la plantilla de PR del repositorio.

4. GitHub Actions ejecuta el pipeline (lint, migraciones, Prettier, pruebas y build); el PR no se fusiona si falla.

5. Un integrante distinto del autor revisa el PR; tras la aprobación se fusiona en develop.

6. Si hay conflictos, se actualiza la rama de trabajo con develop, se resuelven en esa rama y se vuelve a subir antes de pedir la revisión.

7. Al congelar el código se fusiona develop en main y se etiqueta la versión v12.0.0.

Ejemplo de comandos usados en una tarea:

git checkout develop git pull origin develop git checkout -b feat/aprobar-carpeta-en-bloque git add . git commit -m "feat(instructor): aprobar carpeta en bloque con confirmación" git push origin feat/aprobar-carpeta-en-bloque # Después: abrir el pull request hacia develop en GitHub

## Página 8

Historial de commits

![Figura del documento original, página 8](Figuras/taller-p8-58.jpeg)

![Figura del documento original, página 8](Figuras/taller-p8-59.png)

![Figura del documento original, página 8](Figuras/taller-p8-60.png)

## Página 9

Pull requests

![Figura del documento original, página 9](Figuras/taller-p9-63.jpeg)

Ramas

![Figura del documento original, página 9](Figuras/taller-p9-64.png)
