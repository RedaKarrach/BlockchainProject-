FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
COPY apps/indexer/package.json apps/indexer/package.json
COPY packages packages
RUN npm install
COPY apps/indexer apps/indexer
WORKDIR /app/apps/indexer
RUN npm run build
CMD ["npm", "run", "start"]
