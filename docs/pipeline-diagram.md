# Diagrama del Pipeline (PASO 8)

```mermaid
flowchart TD
    A[GitHub Push] --> B[Webhook /github-webhook/]
    B --> C[STAGE: Prepare<br/>checkout SCM · docker/node --version]
    C --> D[STAGE: Install Dependencies<br/>npm install]
    D --> E[STAGE: Test<br/>npm test · reportes JUnit]
    E --> F[STAGE: Build Docker Image<br/>docker build · tag = commit SHA]
    F --> G{¿rama main?}
    G -- No --> J[Fin: solo build]
    G -- Sí --> H[STAGE: Push to Registry<br/>login Docker Hub<br/>push :SHA, :latest, :build-TS]
    H --> I[STAGE: Verify Published Image<br/>docker pull + inspect]
    I --> K[Post Actions<br/>notificaciones · docker image prune]
```

Versión ASCII (para pegar en el reporte):

```
[GitHub Push] -> [Webhook]
      |
   Prepare  -> Install -> Test -> Build -> Push -> Verify -> Post Actions
   (docker) (npm ci)  (junit) (SHA)  (Hub)  (pull)  (mail/cleanup)
```
