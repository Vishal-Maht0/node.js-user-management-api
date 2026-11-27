# User Management & Authentication/Authorization REST API

A secure, production-ready backend REST API built with **Node.js, Express.js (v5), MongoDB, and Mongoose**, deployed on Render with MongoDB Atlas. It implements dual-token JWT authentication (Access + Refresh Token rotation), logout session revocation, role-based and ownership-based authorization, query pagination/search/filtering, schema validation, security hardening, and automated admin seeding.

- **Live API**: [https://node-js-user-management-api.onrender.com](https://node-js-user-management-api.onrender.com)
- **GitHub Repository**: [Vishal-Maht0/node.js-user-management-api](https://github.com/Vishal-Maht0/node.js-user-management-api)

> **Note:** The live API runs on Render's free tier. The instance sleeps after a period of inactivity, so the **first request may take around 30–50 seconds**. Subsequent requests are fast.

---

## 🚀 Features

- **Dual-Token Authentication**: Issues short-lived **Access Tokens (15m)** and long-lived **Refresh Tokens (7d)** on login.
- **Refresh Token Rotation**: `POST /api/auth/refresh` issues a fresh token pair and invalidates the previous refresh token.
- **Session Logout & Token Invalidation**: `POST /api/auth/logout` and password changes clear stored refresh tokens and increment `tokenVersion`, immediately revoking active access tokens.
- **Password Hashing**: Passwords are stored as `bcrypt` hashes (10 salt rounds), never in plain text.
- **Role-Based Authorization (RBAC)**: Admin-only routes (e.g., listing or deleting users).
- **Ownership Authorization**: Normal users can only access or modify their own profile data.
- **Pagination, Search & Filtering**: `GET /api/users` supports page-based pagination (`page`, `limit`), case-insensitive name/email search (`search`), and role filtering (`role`).
- **Request Validation**: Schema-based validation with `Joi` for request bodies and query parameters (field whitelisting, empty payloads rejected, unknown fields stripped).
- **Security Hardening**: Secure HTTP headers with `Helmet` and IP-based rate limiting on authentication routes with `express-rate-limit`.
- **Automated Admin Seeding**: A CLI script creates the initial admin user for fresh environments without manual database edits.
- **Centralized Error Handling**: Unified error middleware and a custom `AppError` class for consistent error responses.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| **Node.js (v22+)** | JavaScript runtime |
| **Express.js (v5)** | Web framework |
| **MongoDB & Mongoose** | NoSQL database and ODM |
| **JSON Web Tokens (JWT)** | Access & Refresh token authentication |
| **bcrypt** | Password hashing and verification |
| **Joi** | Body and query parameter validation |
| **Helmet** | HTTP security headers |
| **express-rate-limit** | Brute-force and rate-limiting protection |
| **dotenv** | Environment variable management |
| **Render & MongoDB Atlas** | Cloud hosting and cloud database |
| **Postman** | End-to-end API testing |

---

## 📁 Project Structure

```text
node.js-user-management-api/
├── config/
│   └── db.js
├── controllers/
│   ├── auth.controller.js
│   └── user.controller.js
├── errors/
│   └── AppError.js
├── middlewares/
│   ├── auth.middleware.js
│   ├── error.middleware.js
│   └── validations/
│       ├── auth.validation.js
│       └── user.validation.js
├── models/
│   ├── user.model.js
│   └── user.schema.js
├── routes/
│   ├── auth.route.js
│   └── user.route.js
├── scripts/
│   └── seedAdmin.js
├── .env.example
├── .gitignore
├── app.js
├── package.json
└── README.md
```

---

## 🚦 Getting Started

### Prerequisites

- Node.js v22 or higher
- MongoDB (local installation or a MongoDB Atlas cluster)

### Installation

```bash
git clone https://github.com/Vishal-Maht0/node.js-user-management-api.git
cd node.js-user-management-api
npm install
```

### Environment Variables

Copy `.env.example` to `.env` and add your own values. **Never commit `.env` to GitHub.**

| Variable | Description |
|---|---|
| `PORT` | Server port (defaults to 5000) |
| `MONGODB_URL` | MongoDB connection string |
| `JWT_SECRET` | Secret key used to sign short-lived Access Tokens |
| `JWT_REFRESH_SECRET` | Secret key used to sign long-lived Refresh Tokens |
| `SEED_ADMIN_NAME` | Name of the admin created by the seed script |
| `SEED_ADMIN_EMAIL` | Email of the admin created by the seed script |
| `SEED_ADMIN_PASSWORD` | Password of the admin (minimum 8 characters) |

### Run the Server

```bash
npm run dev    # development (nodemon)
npm start      # production
```

### Create the First Admin

Registration creates normal users. To create the first admin, set the `SEED_ADMIN_*` variables in `.env` and run:

```bash
node scripts/seedAdmin.js
```

The script hashes the password with `bcrypt` and refuses to run if an admin already exists or if the email is already registered.

---

## 📡 API Endpoints

Base URL: `[https://node-js-user-management-api.onrender.com](https://node-js-user-management-api.onrender.com)`

### Auth Routes (`/api/auth`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a new user |
| POST | `/api/auth/login` | Public | Log in and receive `accessToken` + `refreshToken` |
| POST | `/api/auth/refresh` | Public | Rotate refresh token and issue a new `accessToken` |
| POST | `/api/auth/logout` | Logged-in user | Revoke refresh token and invalidate current access token |
| PATCH | `/api/auth/change-password` | Logged-in user | Change password and invalidate all existing tokens |

### User Routes (`/api/users`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/users` | Admin only | Get paginated, searchable, and filtered list of users |
| GET | `/api/users/:id` | Owner or admin | Get one user by ID |
| PATCH | `/api/users/:id` | Owner or admin | Update allowed fields (`name`, `email`) of a user |
| DELETE | `/api/users/:id` | Admin only | Delete a user |

#### Query Parameters for `GET /api/users`

| Parameter | Type | Default | Description |
|---|---|---|---|
| `page` | Integer (greater than or equal to 1) | `1` | Page number to retrieve |
| `limit` | Integer (`1–50`) | `10` | Number of records per page |
| `role` | String (`user` or `admin`) | — | Filter users by role |
| `search` | String | — | Case-insensitive partial match on `name` or `email` |

### Example Requests

**Login**

```bash
curl -X POST https://node-js-user-management-api.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "Test@12345"}'
```

**Refresh Access Token**

```bash
curl -X POST https://node-js-user-management-api.onrender.com/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken": "<your_refresh_token>"}'
```

**Paginated & Filtered User Search (Admin)**

```bash
curl "https://node-js-user-management-api.onrender.com/api/users?page=1&limit=5&role=user&search=vishal" \
  -H "Authorization: Bearer <your_access_token>"
```

**Logout**

```bash
curl -X POST https://node-js-user-management-api.onrender.com/api/auth/logout \
  -H "Authorization: Bearer <your_access_token>"
```

---

## 🔐 How Authentication Works

1. On registration, the password is hashed with `bcrypt` before saving to MongoDB.
2. On login, credentials are verified and the server issues a short-lived `accessToken` (15 minutes) and a long-lived `refreshToken` (7 days, stored in the database).
3. For protected routes, the client sends `Authorization: Bearer <accessToken>`.
4. The auth middleware verifies the token signature, checks that `tokenVersion` matches the user's current version in MongoDB, and attaches user details to `req.user`.
5. When `accessToken` expires, the client calls `POST /api/auth/refresh` with `refreshToken` to receive a rotated token pair without re-entering credentials.
6. On **logout** or **password change**, `refreshToken` is cleared (`null`) and `tokenVersion` increments by `1`, immediately invalidating any active access tokens (`401`).

---

## ⚠️ Error Responses

All errors follow a consistent JSON structure:

```json
{
  "success": false,
  "message": "Error description"
}
```

| Status | Meaning |
|---|---|
| 400 | Invalid input or query parameter (Joi validation error) |
| 401 | Missing, invalid, expired, or revoked token; wrong credentials |
| 403 | Authenticated but not authorized (wrong role or not the resource owner) |
| 404 | Resource or route not found |
| 409 | Conflict, such as an email that is already registered |
| 429 | Too many requests (rate limit exceeded) |
| 500 | Unexpected server error (internal stack details are hidden) |

---

## 🧪 Testing

The API has been verified end-to-end using Postman across local and Render production environments:

- User registration, login, and dual-token issuance (`accessToken` & `refreshToken`)
- Refresh token rotation and rejection of reused/revoked refresh tokens (`401`)
- Immediate access token invalidation upon logout and password change (`tokenVersion` check)
- Admin-only pagination, case-insensitive search, and role filtering on `GET /api/users`
- Role-based access control (RBAC) and ownership authorization checks (`403`)
- Brute-force rate-limiting behavior (`429`)

---

## 🔮 Future Improvements

- Tool-calling AI Agent integration to interact with API endpoints via natural language
- Automated integration testing with Vitest and Supertest
- Interactive API documentation with Swagger / OpenAPI

---

## 👤 Author

**Vishal Mahto**

- GitHub: [Vishal-Maht0](https://github.com/Vishal-Maht0)
- LinkedIn: [vishal-mahto](https://www.linkedin.com/in/vishal-mahto-04833a322)