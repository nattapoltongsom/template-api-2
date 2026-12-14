FROM node:26-bookworm-slim
WORKDIR /usr/src

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

EXPOSE 3000
CMD ["node", "dist/cmd/start"]
