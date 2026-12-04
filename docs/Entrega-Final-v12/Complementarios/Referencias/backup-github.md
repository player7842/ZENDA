# Guía paso a paso para hacer backup en GitHub

**Material de referencia del instructor.** Los campos de ejemplo pertenecen al formato de origen. Los resultados de ZENDA se documentan en las ediciones aplicadas.

Qué necesitas antes de empezar

Git instalado (git --version).

Cuenta en GitHub.

Autenticación: SSH (recomendado) o PAT (token) para HTTPS.

Opcional: GitHub CLI (gh) si quieres automatizar con más facilidad.

Subir (backup) un repositorio local a GitHub — paso a paso

En tu carpeta del proyecto:

cd /ruta/a/mi-proyecto

git init            # si no está inicializado

git add .

git commit -m "Initial commit"

Crea el repositorio en GitHub (web) o con gh:

Web: crea un nuevo repositorio y copia la URL.

Con GH CLI:

gh repo create mi-usuario/mi-proyecto --public --source=. --remote=origin

Conecta y sube (ejemplo HTTPS):

git remote add origin https://github.com/mi-usuario/mi-proyecto.git

git branch -M main   # o master según tu rama principal

git push -u origin main

(Usa SSH: git@github.com:mi-usuario/mi-proyecto.git)

Hacer backup completo de un repositorio de GitHub a tu equipo (mirror)

Para un respaldo completo (todas las ramas, tags, referencias remotas):

git clone --mirror git@github.com:owner/repo.git

# crea un directorio repo.git que contiene todo el repositorio

Para actualizar ese mirror más tarde:

cd repo.git

git remote update --prune

Para restaurar o copiar a otro remoto:

cd repo.git

git push --mirror git@github.com:otro-usuario/otro-repo.git

Backup portátil: git bundle (archivo único)

Crear bundle (útil para almacenar en disco externo):

git bundle create repo.bundle --all

Restaurar desde bundle:

git clone repo.bundle repo-restored

# o

git clone repo.bundle -b main repo-restored

Backup masivo (todos tus repositorios) — ejemplo con gh (bash)

Necesitas gh autenticado (gh auth login).

mkdir -p ~/github-backups

cd ~/github-backups

# lista y clona todos tus repos como mirror (cambia mi-usuario)

for repo in $(gh repo list mi-usuario --limit 100 --json sshUrl -q '.[].sshUrl'); do

name=$(basename $repo .git)

if [ -d "${name}.git" ]; then

echo "Actualizando ${name}.git"

cd ${name}.git && git remote update --prune && cd ..

else

echo "Clonando mirror ${name}"

git clone --mirror $repo ${name}.git

fi

done

Este script hace clonados iniciales y, si ya existe, actualiza los mirrors.

Cómo restaurar un backup mirror a GitHub (pasos concretos)

En tu máquina tienes repo.git (mirror).

Crea el repositorio destino en GitHub (vacío).

Empuja todo:

cd repo.git

git push --mirror git@github.com:mi-usuario/mi-repo-restored.git

Esto recrea ramas, tags y refs en el remoto destino.

Seguridad y buenas prácticas

No guardes tokens ni secretos en texto plano en scripts. Usa variables de entorno o el credential manager.

En ambientes automatizados, usa deploy keys o tokens con permisos mínimos.

Cifra backups sensibles (ej.: gpg --symmetric repo.bundle o usa filesystem cifrado).

Verifica periódicamente (test restore) que tu backup se restaura correctamente.

Rotación: mantén varias copias (p. ej. 7/30/365 días) y elimina las muy antiguas.

Guarda copias off-site (otro servidor, S3, disco externo).

![Imagen de la fuente](Figuras/backup-github-image1.png)
