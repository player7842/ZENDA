# Guia para desplegar aplicativo en Raylway

**Material de referencia del instructor.** Los campos de ejemplo pertenecen al formato de origen. Los resultados de ZENDA se documentan en las ediciones aplicadas.

🛠️ Requisitos previos

Cuenta en Railway: Regístrate de forma gratuita en railway.app (idealmente vinculando tu cuenta de GitHub).

Repositorio en GitHub: Tu código debe estar subido a un repositorio (preferiblemente público o con permisos concedidos a Railway).

Proyecto funcional localmente: Asegúrate de que tu aplicación corra de manera correcta en tu máquina.

Paso 1: Preparar la aplicación para producción

Antes de subir tu proyecto a la nube, debes asegurarte de que cumpla con los estándares de producción de Railway:

Puerto Dinámico: Tu aplicación nunca debe escuchar en un puerto fijo local (como 3000 u 8000). Debe configurarse para leer el puerto asignado por la plataforma mediante la variable de entorno PORT.

Ejemplo en Node.js (Express): const port = process.env.PORT || 3000;

Script de Inicio (Start Script): Verifica que en tu archivo package.json (si es Node.js) o gestor de dependencias equivalente, exista un comando claro de inicio (por ejemplo: "start": "node index.js"). Si usas frameworks como Python/Django, asegúrate de tener tu archivo requirements.txt y opcionalmente un Procfile.

Paso 2: Crear el proyecto y conectar con GitHub

Entra a tu dashboard de Railway.

Haz clic en el botón New Project.

Selecciona la opción Deploy from GitHub repo.

Si es tu primera vez, autoriza a Railway para acceder a tus repositorios de GitHub.

Busca y selecciona el repositorio de la aplicación web que deseas desplegar.

Railway detectará automáticamente el lenguaje o framework de tu proyecto (Node.js, Python, PHP, Go, etc.) y empezará a preparar el contenedor de compilación.

Paso 3: Añadir Base de Datos (Opcional)

Si tu aplicación web requiere una base de datos (PostgreSQL, MySQL, Redis, MongoDB):

Dentro del panel visual de tu proyecto en Railway, haz clic en el botón + New (o haz clic derecho en el lienzo vacío).

Selecciona Database y elige la tecnología que prefieras (por ejemplo, PostgreSQL o MySQL).

Railway desplegará la base de datos instantáneamente como un servicio independiente dentro del mismo entorno.

Paso 4: Configurar Variables de Entorno

Tus credenciales sensibles (puertos, URIs de bases de datos, claves secretas) no deben ir quemadas en el código, sino configuradas en Railway:

Haz clic sobre el ícono o tarjeta de tu servicio web.

Ve a la pestaña Variables.

Agrega las variables que tu app necesite (ej. PORT, NODE_ENV=production, etc.).

Vinculación con la Base de Datos: Si añadiste una base de datos en el Paso 3, puedes usar la función de referencias de variables de Railway para enlazarlas de forma automática (por ejemplo, asignando ${{Postgres.DATABASE_URL}} a tu variable interna de conexión).

Paso 5: Generar un Dominio Público (Networking)

Por defecto, tu aplicación se despliega de manera interna, por lo que necesitas asignarle una URL pública para que sea accesible en internet:

Entra a la configuración de tu servicio web.

Dirígete a la pestaña Settings y busca la sección Networking.

Haz clic en el botón Generate Domain.

Railway te asignará automáticamente una URL segura con HTTPS terminada en .up.railway.app (la cual puedes personalizar más adelante si posees un dominio propio).

Paso 6: Monitoreo y Verificación del Despliegue

Dirígete a la pestaña Deployments de tu servicio.

Haz clic en el despliegue activo para abrir los View logs (registros en tiempo real).

Comprueba que el proceso de compilación (Build) haya finalizado con éxito y que el servidor haya iniciado correctamente sin errores de ejecución.

Haz clic en la URL generada en el paso anterior para comprobar que tu aplicativo web está en línea y funcionando de manera óptima.

![Imagen de la fuente](Figuras/railway-image1.png)
