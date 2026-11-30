# TP DevOps — Pipeline CI/CD (Git, Docker, Jenkins, Kubernetes)

Application web Node.js minimale servant `Hello World`, avec une pipeline CI/CD complète.

## Structure du dépôt

| Fichier | Rôle |
| --- | --- |
| `app.js` | Serveur HTTP Node.js (écoute sur `0.0.0.0:3000`) |
| `test/app.test.js` | Test unitaire (Node's `node:test`, sans dépendance) |
| `package.json` | Scripts `start` / `test` |
| `Dockerfile` | Image de l'application (`node:20-alpine`) |
| `Jenkinsfile` | Pipeline : checkout → tests → build → push → déploiement |
| `k8s-deployment.yaml` | Deployment (2 replicas) + Service `LoadBalancer` |
| `k8s-secret.yaml.example` | Exemple de Secret Kubernetes (défi supplémentaire) |

## 1. Exécution locale

```bash
npm install
npm start
# ouvrir http://localhost:3000
```

## 2. Tests

```bash
npm test
```

Le test est également exécuté par la pipeline Jenkins (étape `Install & Test`).

## 3. Initialiser le dépôt Git et le pousser sur GitHub

```bash
git init
git add .
git commit -m "Add application, Dockerfile, Jenkinsfile and Kubernetes manifests"
git remote add origin https://github.com/tahaklaii09-ctrl/my-app.git
git branch -M main
git push -u origin main
```

> **Étape manuelle :** créer le dépôt vide `my-app` sur https://github.com/new.

## 4. Construire et pousser l'image Docker

```bash
docker build -t my-app .
docker run -p 3000:3000 my-app

docker tag my-app tahaklaii09/my-app:latest
docker login
docker push tahaklaii09/my-app:latest
```

> **Étapes manuelles :** installer Docker, créer un compte sur https://hub.docker.com/signup.

## 5. Configuration Jenkins

1. Installer Jenkins : https://www.jenkins.io/download/
2. Installer les plugins : **Git**, **Docker**, **Kubernetes**.
3. **Manage Jenkins → Credentials** créer :
   - `kubeconfig` (fichier `kubeconfig` du cluster, type *Secret file*), ID exact.
   - Le push Docker utilise le `docker login` déjà effectué sur l'hôte (le Jenkinsfile
     n'a donc pas besoin du credential `docker-hub-credentials`).
4. Créer un job **Pipeline** → *Pipeline script from SCM* → Git → URL du dépôt,
   chemin du script `Jenkinsfile`.
5. Le nom d'utilisateur Docker Hub (`tahaklaii09`) est déjà renseigné dans le
   `Jenkinsfile` et le `k8s-deployment.yaml`.

## 6. Déploiement Kubernetes

```bash
# Appliquer le manifeste
kubectl apply -f k8s-deployment.yaml

# Vérifier
kubectl get pods
kubectl get svc
```

Le déploiement est aussi effectué automatiquement par la dernière étape du
`Jenkinsfile` : `kubectl apply` avec le credential `kubeconfig`.

> **Étapes manuelles :** installer `kubectl` et disposer d'un cluster
> (minikube : https://minikube.sigs.k8s.io/docs/start/).

Accès à l'application :

- avec minikube : `minikube service my-app-service --url`
- avec un cloud : l'`EXTERNAL-IP` affichée par `kubectl get svc`.

## 7. Défis supplémentaires

- **Tests automatisés :** implémentés dans `test/app.test.js` et intégrés à Jenkins.
- **Secrets :** voir `k8s-secret.yaml.example`. Ne jamais commiter de vraies valeurs.
- **Monitoring :** installer Prometheus + Grafana (par ex. via Helm) et ajouter des
  annotations de scraping Prometheus dans le template du Deployment :
  ```yaml
  metadata:
    annotations:
      prometheus.io/scrape: "true"
      prometheus.io/port: "3000"
  ```
  Puis exposer des métriques avec la bibliothèque `prom-client` et créer un dashboard Grafana.

## Corrections apportées par rapport au PDF

- Ajout de `package.json` (le `npm install` du PDF échouait sans lui).
- `Dockerfile` : ajout des instructions `COPY` manquantes (`package*.json ./` et `. .`).
- Serveur lié à `0.0.0.0` au lieu de `127.0.0.1` (sinon inaccessible depuis
  l'hôte et depuis Kubernetes).
- Node 20 au lieu de Node 14 (fin de support, et nécessaire pour `node:test`).
- Jenkins sur Windows : étapes `bat` au lieu de `sh` (pas de shell POSIX sur l'agent).
- Déploiement via `kubectl` au lieu de `kubernetesDeploy` (plugin `kubernetes-cd` obsolète).
- `imagePullPolicy: IfNotPresent` pour utiliser l'image chargée dans minikube
  (`minikube image load`) et éviter un pull lent depuis Docker Hub.
