FROM node:18-alpine

WORKDIR /app

# Install dependencies for canvas
RUN apk add --no-cache \
    build-base \
    cairo-dev \
    jpeg-dev \
    pango-dev \
    giflib-dev \
    pixman-dev

COPY package*.json ./

RUN npm install --production

COPY . .

EXPOSE 3004

CMD ["node", "server.js"]
