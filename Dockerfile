FROM node:20-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY server.js ./
COPY index.html manifest.json icon.png icon-512.png icon-1024.png ./public/
ENV PORT=8080 DATA_DIR=/app/data
EXPOSE 8080
CMD ["node","server.js"]
