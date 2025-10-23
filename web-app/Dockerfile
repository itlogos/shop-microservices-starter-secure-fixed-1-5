## Dev mode container for Vite
#FROM node:20
#WORKDIR /app
#COPY package.json package-lock.json ./
#RUN npm ci
#COPY . .
#EXPOSE 5173
#CMD ["npm","run","dev","--","--host","0.0.0.0"]

# Dev mode container for Vite
FROM node:20
WORKDIR /app
# Копируем package*.json (сработает и без lock-файла)
COPY package*.json ./
# Устанавливаем зависимости без lock
RUN npm install  --no-audit --no-fund
COPY . .
EXPOSE 5173
CMD ["npm","run","dev","--","--host","0.0.0.0"]