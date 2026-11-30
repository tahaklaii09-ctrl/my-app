pipeline {
    agent any

    environment {
        // Docker Hub ID utilisé pour pousser l'image.
        DOCKERHUB_USERNAME = 'tahaklaii09'
        IMAGE_NAME = "${DOCKERHUB_USERNAME}/my-app"
        IMAGE_TAG = "${env.BUILD_NUMBER}"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install & Test') {
            steps {
                bat 'npm install'
                bat 'npm test'
            }
        }

        stage('Build Docker Image') {
            steps {
                script {
                    docker.build("${IMAGE_NAME}:${IMAGE_TAG}")
                }
            }
        }

        stage('Push Docker Image') {
            steps {
                script {
                    // Le CLI Docker utilise les identifiants déjà stockés sur l'hôte (docker login).
                    bat "docker push ${IMAGE_NAME}:${IMAGE_TAG}"
                    bat "docker tag ${IMAGE_NAME}:${IMAGE_TAG} ${IMAGE_NAME}:latest"
                    bat "docker push ${IMAGE_NAME}:latest"
                }
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                script {
                    withCredentials([file(credentialsId: 'kubeconfig', variable: 'KUBECONFIG_FILE')]) {
                        withEnv(["KUBECONFIG=${KUBECONFIG_FILE}"]) {
                            bat 'kubectl apply -f k8s-deployment.yaml'
                        }
                    }
                }
            }
        }
    }

    post {
        always {
            echo "Pipeline terminé : ${currentBuild.currentResult}"
        }
    }
}
