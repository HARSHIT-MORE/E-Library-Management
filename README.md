# E-Library Management System

A scalable backend system for managing a digital library. The system supports user authentication, role-based access control, book management, borrowing and returning books, search, administrative statistics, and AI-powered book summaries.

## Environment Variable

PORT=5000

NODE_ENV=development

MONGO_URI=mongodb://harshitmore640_db_user:XnxeIntmmzEbPOs7@ac-foc8dp7-shard-00-00.yctety5.mongodb.net:27017,ac-foc8dp7-shard-00-01.yctety5.mongodb.net:27017,ac-foc8dp7-shard-00-02.yctety5.mongodb.net:27017/?ssl=true&replicaSet=atlas-a14upn-shard-0&authSource=admin&appName=Cluster0

JWT_SECRET=39645f98419bf46649851f2727368c6fba12b801

JWT_EXPIRES_IN=7d

AI_API_BASE_URL=https://ai-api.userfacet.com

AI_API_TOKEN=sk-599a528377cd4306823007d8cf41028c

## Features

### Authentication & Authorization

- User registration and login
- JWT-based authentication
- Role-based authorization
- `USER` and `ADMIN` roles
- Protected API endpoints

### Book Management

- Create, read, update and delete books
- ISBN support
- Book categories and publication year
- Multiple copy management
- Automatic available-copy tracking
- Text indexes for efficient search
- Admin-only book modifications

### Borrowing System

- Borrow available books
- Configurable borrowing duration
- Due-date tracking
- Return books
- Personal borrowing history
- Admin access to all borrowing records
- Prevents borrowing when no copies are available

### AI-Powered Book Summaries

- Generates summaries using the provided AI API
- Uses `gpt-4o-mini` through the Userfacet AI API
- AI summaries are cached in the database
- Repeated requests return cached results and preserve API quota
- Cached summaries are invalidated when relevant book information changes
- AI quota usage can be checked through the API

### Validation & Security

- Joi request validation
- Helmet security headers
- Rate limiting
- CORS support
- Global error handling
- MongoDB/Mongoose validation

### API Documentation

Interactive Swagger/OpenAPI documentation is available at:

```text
http://localhost:5000/api-docs
```

---

# Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- Joi
- Swagger/OpenAPI
- Userfacet AI API
- Helmet
- express-rate-limit

---

# Project Structure

```text
e-library-management/
│
├── src/
│   ├── config/
│   │   ├── db.js
│   │   └── swagger.js
│   │
│   ├── controllers/
│   │   ├── ai.controller.js
│   │   ├── auth.controller.js
│   │   ├── book.controller.js
│   │   ├── borrow.controller.js
│   │   └── dashboard.controller.js
│   │
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   ├── error.middleware.js
│   │   ├── role.middleware.js
│   │   └── validate.middleware.js
│   │
│   ├── models/
│   │   ├── Book.js
│   │   ├── Borrow.js
│   │   └── User.js
│   │
│   ├── routes/
│   │   ├── ai.routes.js
│   │   ├── auth.routes.js
│   │   ├── book.routes.js
│   │   ├── borrow.routes.js
│   │   └── dashboard.routes.js
│   │
│   ├── services/
│   │   └── ai.service.js
│   │
│   ├── utils/
│   │   ├── ApiError.js
│   │   ├── asyncHandler.js
│   │   └── generateToken.js
│   │
│   ├── validators/
│   │   └── schemas.js
│   │
│   └── app.js
│
├── server.js
├── package.json
├── .env
└── README.md
```

---

# Installation

## 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd e-library-management
```

## 2. Install dependencies

```bash
npm install
```

## 3. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=5000
NODE_ENV=development

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_strong_secret_key
JWT_EXPIRES_IN=7d

AI_API_BASE_URL=https://ai-api.userfacet.com
AI_API_TOKEN=your_private_ai_api_token
```

> Never commit `.env` or expose your AI API token.

## 4. Start the application

Development:

```bash
npm run dev
```

Production:

```bash
npm start
```

Server:

```text
http://localhost:5000
```

Health check:

```text
GET /health
```

Swagger documentation:

```text
http://localhost:5000/api-docs
```

---

# API Overview

## Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Authenticated |

## Books

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/books` | Public |
| GET | `/api/books/:id` | Public |
| POST | `/api/books` | Admin |
| PATCH | `/api/books/:id` | Admin |
| DELETE | `/api/books/:id` | Admin |

## Borrowing

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/borrows/books/:bookId` | Authenticated |
| PATCH | `/api/borrows/:borrowId/return` | Authenticated |
| GET | `/api/borrows/my-history` | Authenticated |
| GET | `/api/borrows` | Admin |

## AI

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/ai/books/:bookId/summary` | Authenticated |
| GET | `/api/ai/usage` | Authenticated |

## Dashboard

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/dashboard` | Admin |

---

# Key Design Decisions

## AI Summary Caching

The provided AI API has a limited request quota. To avoid unnecessary calls, generated summaries are stored with each book.

```text
First Request
     ↓
Check Database Cache
     ↓
No Summary Found
     ↓
Call AI API
     ↓
Store Summary
     ↓
Return Summary
```

Subsequent requests return the stored summary without calling the AI API again.

When relevant book fields such as title, author, description, or content are updated, the cached summary is invalidated.

## Book Availability

The system maintains:

```text
totalCopies
availableCopies
```

When a book is borrowed:

```text
availableCopies -= 1
```

When returned:

```text
availableCopies += 1
```

The update workflow prevents `availableCopies` from becoming negative.

## Role-Based Access

```text
USER
 ├── Browse books
 ├── Borrow books
 ├── Return books
 └── Generate AI summaries

ADMIN
 ├── All USER permissions
 ├── Create books
 ├── Update books
 ├── Delete books
 ├── View all borrowing records
 └── View dashboard statistics
```

## Validation Layers

Requests are validated at multiple levels:

```text
Client Request
     ↓
Joi Validation
     ↓
Authentication / Authorization
     ↓
Controller Business Logic
     ↓
Mongoose Schema Validation
     ↓
MongoDB
```

This prevents invalid data from reaching the database.

---

# Future Improvements

- Pagination for books and borrowing records
- Advanced search and filtering
- Refresh tokens
- Email reminders for overdue books
- Book reservations/waitlists
- Fine calculation for late returns
- Unit and integration tests
- Docker containerization
- CI/CD pipeline
- Redis caching
- Audit logs
- Multi-library/branch support

---

# Author

**Harshit Kumar More**

M.Sc. Computer Science  
Department of Computer Science  
University of Delhi