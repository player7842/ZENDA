# Respaldo y recuperación del código de ZENDA

![Encabezado ZENDA CGMLTI](../Recursos/encabezado-zenda.png)

**Alcance.** Guardar las referencias Git que anuncia el repositorio original, incluidos main, develop y la etiqueta de la liberación. Ejecutar desde Git Bash en una carpeta de copias. Un paquete fechado conserva el punto de recuperación aunque el remoto cambie después.

~~~bash
git clone --mirror https://github.com/player7842/ZENDA.git ZENDA-respaldo.git
git -C ZENDA-respaldo.git fsck --full
git -C ZENDA-respaldo.git rev-parse 'v12.0.0^{commit}'
git -C ZENDA-respaldo.git bundle create ../ZENDA-v12.bundle --all
git -C ZENDA-respaldo.git bundle verify ../ZENDA-v12.bundle
~~~

Para este corte, la etiqueta debe resolver al commit `5a58c41b95ee84655089a093718cbd7f0ab0403e`. Conserva el bundle en una ubicación autorizada e independiente del equipo. Para un corte posterior actualiza el espejo con `git -C ZENDA-respaldo.git remote update --prune` y crea otro paquete con fecha y nombre propios.

### Ensayo de recuperación en una carpeta nueva

~~~bash
git clone ZENDA-v12.bundle ZENDA-restauracion
git -C ZENDA-restauracion fsck --full
git -C ZENDA-restauracion rev-parse 'v12.0.0^{commit}'
git -C ZENDA-restauracion branch -a
~~~

Registrar origen, fecha, etiqueta, SHA obtenido, ubicación de la copia y resultado del ensayo. Para el repositorio personal, repetir el procedimiento con su URL y registrar su SHA por separado. Los issues, PR, adjuntos y configuración de los proveedores requieren su propio inventario. Para recuperar el servicio completo también hacen falta el respaldo PostgreSQL, los objetos privados y la configuración autorizada.

[Guía original y variantes de respaldo](Referencias/backup-github.md) · [Respaldo de datos y evidencias](../Fuentes/06-Copias-y-migracion.md)
