# Ejecución de Postman en el ensayo ZENDA

Importar la colección y crear un entorno privado. Configurar `baseUrl` (API, sin `/api`), `frontendOrigin` exacto y las cuentas demo. Completar los identificadores con la ficha asignada, la ficha ajena, una ficha destino vacía, un grupo, un ítem y una evidencia del grupo de prueba. Definir `csvEnsayo` con datos sintéticos. Al iniciar sesión, los tokens se guardan en el entorno local. Conservar las variables de la colección compartida vacías.

Ejecutar primero Autenticación y luego las carpetas de aceptación. Evaluación y Listas escriben en la base de ensayo. Usar una ficha destino vacía al repetir la copia. Exportar solo el reporte sin credenciales ni tokens.

~~~bash
pnpm dlx newman run docs/Testing/postman/ZENDA-PSI.postman_collection.json \
  -e /ruta/privada/zenda-qa.postman_environment.json
~~~

Estado: colección preparada. La ejecución y el reporte del Runner quedan por registrar en el [informe PSI](../informe-verificacion-psi.md).
