pipeline {
    agent any

    environment {
        // ============ Registro: Docker Hub ============
        REGISTRY   = 'docker.io'
        // Formato: usuario/repositorio  (CAMBIA "tu-usuario")
        IMAGE_NAME = 'oizc22/mi-app'

        // Credencial de tipo "Username with password" creada en Jenkins
        DOCKER_CREDENTIALS_ID = 'docker-hub-credentials'

        // Variables de versión
        COMMIT_SHA      = "${env.GIT_COMMIT ? env.GIT_COMMIT.take(7) : 'dev'}"
        BUILD_TIMESTAMP = "${new Date().format('yyyyMMdd-HHmmss')}"

        // Tags de la imagen
        IMAGE_TAG_COMMIT = "${IMAGE_NAME}:${COMMIT_SHA}"
        IMAGE_TAG_LATEST = "${IMAGE_NAME}:latest"
        IMAGE_TAG_BUILD  = "${IMAGE_NAME}:build-${BUILD_TIMESTAMP}"
    }

    options {
        timestamps()
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    stages {

        // ============================================
        // STAGE 1: Preparación
        // ============================================
        stage('Prepare') {
            steps {
                echo '🔧 Preparando entorno...'
                sh 'docker --version'
                sh 'node --version'
                sh 'npm --version'
                sh 'echo "Commit: ${COMMIT_SHA} | Build: ${BUILD_TIMESTAMP}"'
            }
        }

        // ============================================
        // STAGE 2: Instalación de dependencias
        // ============================================
        stage('Install Dependencies') {
            steps {
                echo '📥 Instalando dependencias...'
                sh 'npm install'
            }
        }

        // ============================================
        // STAGE 3: Tests
        // ============================================
        stage('Test') {
            steps {
                echo '🧪 Ejecutando tests...'
                sh 'npm test'
            }
            post {
                always {
                    junit allowEmptyResults: true, testResults: 'test-results/**/*.xml'
                }
            }
        }

        // ============================================
        // STAGE 4: Build de la imagen Docker
        // ============================================
        stage('Build Docker Image') {
            steps {
                echo '🐳 Construyendo imagen Docker...'
                script {
                    docker.build("${IMAGE_TAG_COMMIT}")
                }
            }
        }

        // ============================================
        // STAGE 5: Publicación en Docker Hub
        // ============================================
        stage('Push to Registry') {
            when {
                anyOf {
                    branch 'main'
                    branch 'master'
                    expression { env.BRANCH_NAME == null }   // job Pipeline simple
                }
            }
            steps {
                echo '📤 Publicando imagen en Docker Hub...'
                withCredentials([usernamePassword(
                    credentialsId: "${DOCKER_CREDENTIALS_ID}",
                    usernameVariable: 'DOCKER_USER',
                    passwordVariable: 'DOCKER_PASS'
                )]) {
                    sh '''
                        echo "$DOCKER_PASS" | docker login -u "$DOCKER_USER" --password-stdin
                    '''
                    sh """
                        docker tag ${IMAGE_TAG_COMMIT} ${IMAGE_TAG_LATEST}
                        docker tag ${IMAGE_TAG_COMMIT} ${IMAGE_TAG_BUILD}
                    """
                    sh """
                        docker push ${IMAGE_TAG_COMMIT}
                        docker push ${IMAGE_TAG_LATEST}
                        docker push ${IMAGE_TAG_BUILD}
                    """
                    sh 'docker logout'
                }
            }
        }

        // ============================================
        // STAGE 6: Verificación de la imagen publicada
        // ============================================
        stage('Verify Published Image') {
            when {
                anyOf {
                    branch 'main'
                    branch 'master'
                    expression { env.BRANCH_NAME == null }
                }
            }
            steps {
                echo '🔍 Verificando imagen publicada...'
                sh """
                    docker rmi ${IMAGE_TAG_COMMIT} || true
                    docker pull ${IMAGE_TAG_COMMIT}
                    docker image inspect ${IMAGE_TAG_COMMIT} --format '{{.RepoTags}} {{.Created}}'
                """
            }
        }
    }

    post {
        success {
            echo "✅ Pipeline completado. Imagen publicada: ${IMAGE_TAG_COMMIT}"
            // emailext(
            //     subject: "✅ Pipeline OK: ${env.JOB_NAME} - ${env.BUILD_NUMBER}",
            //     body: "Imagen publicada: ${IMAGE_TAG_COMMIT}",
            //     to: 'equipo@ejemplo.com'
            // )
        }
        failure {
            echo '❌ Pipeline falló. Revisa los logs.'
            // emailext(
            //     subject: "❌ Pipeline Failed: ${env.JOB_NAME} - ${env.BUILD_NUMBER}",
            //     body: "El pipeline ha fallado. Revisa los logs.",
            //     to: 'equipo@ejemplo.com'
            // )
        }
        cleanup {
            echo '🧹 Limpiando recursos...'
            sh 'docker image prune -f || true'
        }
    }
}
