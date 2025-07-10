#Dockerfile for the frontend service
FROM node:22-slim

WORKDIR /app

COPY package*.json ./
RUN npm install

# Install MUI
RUN npm install @mui/material @emotion/react @emotion/styled @mui/icons-material react-router-dom


COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev"]