FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
COPY apps/api/package.json apps/api/package.json
COPY packages packages
RUN npm install
COPY apps/api apps/api
WORKDIR /app/apps/api
RUN npm run build
EXPOSE 4000
CMD ["npm", "run", "start"]
