# Financial Dashboard Backend

This project is the backend for a Financial Dashboard application. It provides a RESTful API for managing users, financial records, and provides summary data for a dashboard.

## Technologies Used

*   **Node.js**: JavaScript runtime environment.
*   **Express.js**: Web framework for Node.js.
*   **MongoDB**: NoSQL database for data storage.
*   **Mongoose**: ODM for MongoDB.
*   **JWT (JSON Web Tokens)**: For authentication.
*   **bcrypt.js**: For password hashing.
*   **express-validator**: For input validation.
*   **dotenv**: For managing environment variables.

## Project Structure

```
Backend/
├── controllers/
│   ├── dashboardController.js
│   ├── recordController.js
│   └── userController.js
├── middleware/
│   └── auth.js
├── models/
│   ├── Record.js
│   └── User.js
├── routes/
│   ├── dashboardRoutes.js
│   ├── recordRoutes.js
│   └── userRoutes.js
├── .env.example
├── package.json
└── server.js
```

## Setup and Installation

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    ```
2.  **Navigate to the Backend directory:**
    ```bash
    cd assignment/Backend
    ```
3.  **Install dependencies:**
    ```bash
    npm install
    ```
4.  **Create a `.env` file by copying the example:**
    ```bash
    cp .env.example .env
    ```
5.  **Update the `.env` file with your environment variables:**
    - `MONGO_URI`: Your MongoDB connection string.
    - `JWT_SECRET`: A secret key for signing JWTs.
6.  **Make sure you have MongoDB installed and running.**
7.  **Start the server:**
    ```bash
    node server.js
    ```
    The server will start on `http://localhost:3000`.

## Data Models

### User Model

```javascript
{
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['viewer', 'analyst', 'admin'], default: 'viewer' },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' }
}
```

### Record Model

```javascript
{
  amount: { type: Number, required: true },
  type: { type: String, enum: ['income', 'expense'], required: true },
  category: { type: String, required: true },
  date: { type: Date, required: true },
  notes: { type: String },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  deletedAt: { type: Date, default: null }
}
```

## API Endpoints

### User Routes

- **`POST /api/users`**
  - **Description**: Creates a new user.
  - **Required Role**: `admin`
  - **Request Body**:
    ```json
    {
      "name": "John Doe",
      "email": "john.doe@example.com",
      "password": "password123",
      "role": "analyst"
    }
    ```
  - **Success Response (201)**:
    ```json
    {
      "id": "60d0fe4f5311236168a109ca",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "role": "analyst",
      "status": "active"
    }
    ```
  - **Error Response (400)**:
    ```json
    {
      "errors": [{ "field": "email", "message": "Must be a valid email." }]
    }
    ```

- **`POST /api/users/login`**
  - **Description**: Authenticates a user and returns a JWT.
  - **Required Role**: None
  - **Request Body**:
    ```json
    {
      "email": "john.doe@example.com",
      "password": "password123"
    }
    ```
  - **Success Response (200)**:
    ```json
    {
      "user": { "id": "...", "name": "John Doe", "email": "...", "role": "analyst" },
      "token": "jwt.token.string"
    }
    ```
  - **Error Response (401)**: `{"error": "Invalid credentials"}`

- **`PUT /api/users/:id`**
  - **Description**: Updates a user's role or status.
  - **Required Role**: `admin`
  - **Request Body**:
    ```json
    {
      "role": "viewer",
      "status": "inactive"
    }
    ```
  - **Success Response (200)**: The updated user object.
  - **Error Response (404)**: `{"error": "User not found"}`

### Record Routes

- **`POST /api/records`**
  - **Description**: Creates a new financial record.
  - **Required Role**: `admin`, `analyst`
  - **Request Body**:
    ```json
    {
      "amount": 150.75,
      "type": "expense",
      "category": "Groceries",
      "date": "2024-05-20T14:00:00.000Z",
      "notes": "Weekly shopping"
    }
    ```
  - **Success Response (201)**: The created record object.
  - **Error Response (400)**: Validation errors.

- **`GET /api/records`**
  - **Description**: Retrieves a list of financial records, with optional filtering.
  - **Required Role**: `admin`, `analyst`, `viewer`
  - **Success Response (200)**: An array of record objects.

- **`PUT /api/records/:id`**
  - **Description**: Updates a financial record.
  - **Required Role**: `admin`, `analyst`
  - **Request Body**: Partial record object with fields to update.
  - **Success Response (200)**: The updated record object.
  - **Error Response (404)**: `{"error": "Record not found"}`

- **`DELETE /api/records/:id`**
  - **Description**: Soft deletes a financial record.
  - **Required Role**: `admin`
  - **Success Response (200)**: `{"message": "Record deleted successfully"}`
  - **Error Response (404)**: `{"error": "Record not found"}`

### Dashboard Routes

- **`GET /api/dashboard`**
  - **Description**: Retrieves an aggregated summary of financial data.
  - **Required Role**: `admin`, `analyst`, `viewer`
  - **Success Response (200)**: See [Dashboard Response](#dashboard-response) section.

## Role Permissions

| Permission                | Viewer | Analyst | Admin |
| ------------------------- | :----: | :-----: | :---: |
| View Dashboard Summary    |   ✅   |    ✅   |   ✅   |
| View Records              |   ✅   |    ✅   |   ✅   |
| Create Records            |   ❌   |    ✅   |   ✅   |
| Update Records            |   ❌   |    ✅   |   ✅   |
| Delete Records            |   ❌   |    ❌   |   ✅   |
| Create Users              |   ❌   |    ❌   |   ✅   |
| Update User Role/Status   |   ❌   |    ❌   |   ✅   |

## Dashboard Response

Example response from `GET /api/dashboard`:
```json
{
  "totalIncome": 5000,
  "totalExpenses": 2500,
  "netBalance": 2500,
  "categoryBreakdown": [
    { "category": "Salary", "total": 5000 },
    { "category": "Groceries", "total": -800 },
    { "category": "Rent", "total": -1500 },
    { "category": "Utilities", "total": -200 }
  ],
  "monthlyTrends": [
    { "month": "2024-01", "income": 5000, "expenses": 2200 },
    { "month": "2024-02", "income": 5000, "expenses": 2400 },
    { "month": "2024-03", "income": 5000, "expenses": 2500 }
  ],
  "recentRecords": [
    {
      "_id": "60d0fe4f5311236168a109cb",
      "amount": 50,
      "type": "expense",
      "category": "Dining",
      "date": "2024-03-15T12:00:00.000Z",
      "userId": "..."
    }
  ]
}
```

## Filtering Records

The `GET /api/records` endpoint supports the following query parameters for filtering:

- `type`: Filter by record type (`income` or `expense`).
  - Example: `/api/records?type=income`
- `category`: Filter by a specific category name.
  - Example: `/api/records?category=Groceries`
- `from`: The start date for a date range filter (YYYY-MM-DD).
  - Example: `/api/records?from=2024-01-01`
- `to`: The end date for a date range filter (YYYY-MM-DD).
  - Example: `/api/records?to=2024-03-31`

Parameters can be combined: `/api/records?type=expense&from=2024-01-01&to=2024-01-31`

## Assumptions & Tradeoffs

- **MongoDB for Flexibility**: MongoDB was chosen to allow for flexible schema and easy iteration during development.
- **Soft Deletes for Records**: Records are soft-deleted to preserve historical data and allow for recovery. Users, however, are hard-deleted.
- **No Pagination**: For simplicity, API endpoints returning lists do not implement pagination, which could be a performance issue with large datasets.
- **Stateless JWT**: JWTs are stateless and do not have a refresh mechanism; they expire after a fixed time.
- **UTC Timestamps**: All dates and timestamps are stored in UTC to ensure consistency across timezones.
- **Admin-Only Role Management**: Users cannot change their own role; this action is restricted to administrators to maintain security.

## Known Limitations / Future Improvements

- **Pagination**: Implement pagination for list endpoints (`/api/records`).
- **Refresh Tokens**: Add a JWT refresh token mechanism for better user experience and security.
- **Rate Limiting**: Introduce rate limiting to protect the API from abuse.
- **Unit & Integration Tests**: Add a comprehensive test suite to ensure code quality and reliability.
- **API Documentation**: Generate interactive API documentation using tools like Swagger or OpenAPI.
