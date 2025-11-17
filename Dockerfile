# Stage 1: Build the Angular application
FROM node:22-alpine AS build
 
WORKDIR /app
 
COPY package.json ./
RUN npm install
 
COPY . .
RUN npm run build-dev
 
# Stage 2: Serve the application with Nginx
FROM nginx:alpine
 
COPY default.conf /etc/nginx/conf.d/default.conf
COPY --from=build app/dist/sk-aws-gptxponent/browser /usr/share/nginx/html
 
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]