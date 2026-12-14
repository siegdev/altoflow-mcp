FROM node:20-alpine
WORKDIR /app
COPY package.json ./
COPY dist ./dist
ENTRYPOINT ["node", "dist/cli.js"]
