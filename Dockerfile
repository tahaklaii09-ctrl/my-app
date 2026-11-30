FROM node:20-alpine

# Création du répertoire de l'application
WORKDIR /usr/src/app

# Installation des dépendances (couche mise en cache tant que package.json ne change pas)
COPY package*.json ./
RUN npm install --omit=dev

# Copie du code source
COPY . .

EXPOSE 3000

CMD ["node", "app.js"]
