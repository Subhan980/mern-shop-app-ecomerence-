# ShopSphere — MERN E-commerce Starter

A small full-stack e-commerce application for the DevOps learning project.

## Features
- React product catalogue
- User registration and login (bcrypt password hashing + JWT)
- MongoDB product, user and order collections
- Cart and demo checkout
- Stock validation and order history storage
- Health endpoint: `GET /api/health`

> Demo scope: this starter has no payment gateway, password reset, production rate limiting, or admin product-management UI. Do not expose it publicly with demo settings unchanged.

## Requirements
- Node.js 20+
- MongoDB 7+ running locally or a MongoDB connection string

## 1. Start MongoDB
If MongoDB is installed locally, start its service. Confirm it is listening on port 27017.

## 2. Start the backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env and set a long random JWT_SECRET
npm run seed
npm run dev
```
API: `http://localhost:5000/api`  
Health check: `http://localhost:5000/api/health`

## 3. Start the frontend (new terminal)
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:5173`.

## API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |
| GET | `/api/products` | List products |
| GET | `/api/products/:id` | Product detail |
| POST | `/api/orders` | Place order (Bearer token) |
| GET | `/api/orders/my` | Current user's orders (Bearer token) |

## Environment
Backend `.env`:
- `PORT`: API port (default 5000)
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: long random secret; never commit `.env`
- `CLIENT_URL`: allowed frontend origin

Frontend `.env`:
- `VITE_API_URL`: backend API base URL

## Suggested Git hygiene
`.env` files are intentionally not included. Keep secrets out of GitHub. Add `.env` to `.gitignore` before pushing.

## Next DevOps phase
Once this app runs locally, the next phase is Dockerfiles and Docker Compose. Kubernetes manifests come after the CI/CD and image-publishing stages.
