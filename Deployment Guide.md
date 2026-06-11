# Deployment Guide

Follow these steps to deploy AppVerse AI locally.

## Prerequisites
- Docker Desktop
- Java 21
- Node.js 20+
- Maven

## Step 1: Environment Variables
Create a `.env` file in the root directory (where `docker-compose.yml` is located) with your Gemini API key:
```env
GEMINI_API_KEY=your_actual_api_key_here
```

## Step 2: Build the Projects
Before deploying with Docker Compose, build the backend locally:
```bash
cd backend
./mvnw clean package -DskipTests
cd ..
```

## Step 3: Run with Docker Compose
Run the following command from the root directory to build the frontend image and start the entire stack:
```bash
docker-compose up -d --build
```

## Step 4: Access the Application
- **Frontend (React UI)**: http://localhost:80
- **Backend API Docs (Swagger)**: http://localhost:8080/swagger-ui.html
- **MySQL Database**: `localhost:3307` (Credentials: appverse_user / appverse_password)

## Troubleshooting
- If you change the frontend API URL, make sure it points to `http://localhost:8080/api` in `src/services/api.js`.
- For AI features, you MUST provide a valid `GEMINI_API_KEY`. Without it, AI features will return a generic error or fallback message.
