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
                sh 'npm install'
                sh 'npm test'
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
                    sh "docker push ${IMAGE_NAME}:${IMAGE_TAG}"
                    sh "docker tag ${IMAGE_NAME}:${IMAGE_TAG} ${IMAGE_NAME}:latest"
                    sh "docker push ${IMAGE_NAME}:latest"
                }
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                script {
                    kubernetesDeploy(
                        kubeconfigId: 'kubeconfig',
                        configs: 'k8s-deployment.yaml',
                        enableConfigSubstitution: true
                    )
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
