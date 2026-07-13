# mi-app — Publicación de imagen Docker con Jenkins Pipeline

Proyecto completo de la práctica **Act1_P3_Jenkins**, configurado para publicar en **Docker Hub**.

## Estructura

```
mi-app/
├── Jenkinsfile                 # Pipeline declarativo (principal)
├── Jenkinsfile.scripted        # Alternativa scripted (PASO 5)
├── Jenkinsfile.multibranch     # Variante multibranch
├── Dockerfile                  # Imagen de la app (node:18-alpine)
├── package.json
├── src/
│   ├── index.js                # Servidor
│   └── app.js                  # Rutas: / y /health
├── tests/
│   └── app.test.js             # Mocha + supertest → reportes JUnit
├── jenkins/
│   ├── docker-compose.yml      # Jenkins local con Docker + Node
│   ├── Dockerfile.jenkins
│   └── plugins.txt             # Docker Pipeline, GitHub, Stage View, JUnit...
└── docs/
    └── pipeline-diagram.md     # Diagrama del pipeline (PASO 8)
```

## 0. Probar la app en local (sin Jenkins)

```bash
npm install
npm run test:local     # 3 tests
npm start              # http://localhost:3000
docker build -t mi-app:dev .
docker run --rm -p 3000:3000 mi-app:dev
curl http://localhost:3000/health
```

## 1. Levantar Jenkins

```bash
cd jenkins
docker compose up -d --build
docker compose logs -f jenkins    # copia la contraseña inicial
```

Abre http://localhost:8080, pega la contraseña, instala plugins sugeridos y crea tu usuario.
Los plugins de la práctica (Docker Pipeline, GitHub, Pipeline: Stage View, JUnit, Credentials Binding, Email Extension) ya vienen preinstalados vía `plugins.txt`.

## 2. Credenciales de Docker Hub (PASO 1)

Dashboard → Manage Jenkins → Credentials → System → Global credentials → **Add Credentials**

| Campo | Valor |
|---|---|
| Kind | Username with password |
| Username | tu usuario de Docker Hub |
| Password | tu **Access Token** de Docker Hub (Account Settings → Security) |
| ID | `docker-hub-credentials` |

> El ID debe coincidir exactamente: el `Jenkinsfile` lo referencia en `DOCKER_CREDENTIALS_ID`.

## 3. Ajustar el Jenkinsfile

En `Jenkinsfile`, cambia:

```groovy
IMAGE_NAME = 'tu-usuario/mi-app'   // ← tu usuario de Docker Hub
```

## 4. Crear el Job (PASO 6)

Dashboard → New Item → nombre `mi-app-pipeline` → tipo **Pipeline**

- Definition: **Pipeline script from SCM**
- SCM: Git · Repository URL: `https://github.com/tu-usuario/mi-app.git`
- Branch: `*/main`
- Script Path: `Jenkinsfile`

Webhook en GitHub (trigger automático): Settings → Webhooks → Add webhook
`http://TU-IP:8080/github-webhook/` · content type `application/json` · evento *push*.
(En Jenkins marca "GitHub hook trigger for GITScm polling" en el job.)

## 5. Ejecutar y verificar (PASO 7)

Build Now → observa el Stage View. Al terminar:

```bash
docker pull tu-usuario/mi-app:latest
docker pull tu-usuario/mi-app:$(git rev-parse --short HEAD)
docker image inspect tu-usuario/mi-app:latest
```

## Stages del pipeline

| Stage | Qué hace |
|---|---|
| Prepare | Verifica docker / node / npm y muestra commit + timestamp |
| Install Dependencies | `npm install` |
| Test | `npm test` → `test-results/results.xml` publicado como JUnit |
| Build Docker Image | `docker build` con tag = commit SHA |
| Push to Registry | Login a Docker Hub y push de `:SHA`, `:latest`, `:build-<timestamp>` |
| Verify Published Image | `docker pull` + `docker image inspect` de la imagen publicada |
| post | success/failure (emailext comentado) + `docker image prune` |

## Problemas comunes

- **`docker: command not found`** — el contenedor de Jenkins ya trae el CLI de Docker y monta `/var/run/docker.sock`. Si usas otro agente, añade `-v /var/run/docker.sock:/var/run/docker.sock`.
- **`denied: requested access to the resource is denied`** — el `IMAGE_NAME` no coincide con tu usuario de Docker Hub, o el token no tiene permiso de escritura.
- **`permission denied on /var/run/docker.sock`** — el compose corre Jenkins como `root`; si lo cambias, agrega el usuario `jenkins` al grupo `docker`.
- **Tests sin reporte JUnit** — `npm test` escribe en `test-results/`; el stage usa `allowEmptyResults: true`.

## Checklist de entregables

- [x] Jenkins con plugins necesarios (`jenkins/plugins.txt`)
- [ ] Credencial `docker-hub-credentials` creada
- [x] Jenkinsfile con los 6 stages
- [ ] Pipeline ejecutado exitosamente
- [ ] Imagen publicada en Docker Hub
- [ ] Tags verificados: commit SHA, latest, build-timestamp
- [x] Diagrama del pipeline (`docs/pipeline-diagram.md`)
- [x] Notificaciones configuradas (emailext, comentado)
