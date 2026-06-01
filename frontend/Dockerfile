# Build Stage
FROM node:20-alpine AS build

ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

WORKDIR /app

# Copy dependency files
COPY package*.json /app/

# Install dependencies
RUN npm install

# Copy source code files
COPY . /app/

# Build React production bundle
RUN npm run build

# Production Stage with Nginx
FROM nginx:alpine

# Copy built assets from Build Stage
COPY --from=build /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration for routing
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
