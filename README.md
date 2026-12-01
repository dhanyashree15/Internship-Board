# Internship Board – Production-Ready Capstone

A web-based Internship Board application built using Node.js, Express.js, SQLite, HTML, CSS, and JavaScript.

The application allows users to explore available internship opportunities, search and filter listings, and submit applications through a secure application form.

## Features

### Frontend
- Display available internships from the API.
- Search and filter internship opportunities.
- Responsive design for desktop, tablet, and mobile screens.
- Loading and error messages.
- Retry functionality when loading fails.
- Secure internship application form.
- Client-side form validation.
- Success and error notifications.

### Backend
- REST API for internship management.
- Create, read, update, and delete internship records.
- Application submission and retrieval.
- Server-side input validation.
- Pagination support.
- SQLite database integration.
- API health check endpoint.
- Request logging with HTTP status codes and response times.

### Security
- Helmet security headers.
- API rate limiting.
- Parameterized SQL queries.
- JSON request size limit.
- Server-side input validation.
- Centralized error handling.

### Monitoring
- Health check endpoint to verify API availability.
- Request logs showing HTTP method, URL, status code, and response time.
- Server startup status messages.

## Technologies Used

| Technology | Purpose |
|---|---|
| HTML | Frontend structure |
| CSS | Styling and responsive design |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | REST API |
| SQLite | Database |
| better-sqlite3 | Database operations |
| Helmet | Security headers |
| express-rate-limit | API rate limiting |
| Jest | Automated testing |
| Supertest | API testing |

## Project Structure

```text
Internship-Board/
│
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── tests/
│   └── server.test.js
│
├── server.js
├── schema.sql
├── package.json
├── package-lock.json
├── README.md
├── SECURITY.md
└── TEST-REPORT.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/devisrir25cse/Internship-Board.git
```

### 2. Open the project folder

```bash
cd Internship-Board
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the server

```bash
node server.js
```

Expected output:

```text
INTERNSHIP BOARD SERVER STARTED
Server running on port 5000
```

### 5. Open the application

Visit:

```text
http://localhost:5000
```

## API Endpoints

### Internship APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/internships` | Get internships |
| GET | `/api/internships/:id` | Get one internship |
| POST | `/api/internships` | Create an internship |
| PUT | `/api/internships/:id` | Update an internship |
| DELETE | `/api/internships/:id` | Delete an internship |

### Application APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/applications` | Submit an application |
| GET | `/api/applications` | View submitted applications |

### Health Check API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check API health status |

Example:

```text
http://localhost:5000/api/health
```

Expected response:

```json
{
  "success": true,
  "message": "Internship Board API is healthy",
  "timestamp": "2026-11-29T04:16:16.987Z"
}
```

## Application Request Example

```json
{
  "applicant_name": "Devi",
  "email": "devi@example.com",
  "internship_id": 1,
  "message": "I am interested in this internship."
}
```

## Pagination

Use query parameters to retrieve internship records page by page.

Example:

```text
http://localhost:5000/api/internships?page=1&limit=5
```

## Logging and Monitoring

The application includes request logging middleware.

It records:
- Request timestamp.
- HTTP method.
- Requested URL.
- HTTP response status.
- Response time in milliseconds.

Example log:

```text
2026-11-29T04:16:16.987Z | GET /api/health | Status: 200 | 3ms
```

The health check endpoint helps verify whether the API is running correctly.

## Security Implementation

- Helmet adds security-related HTTP headers.
- Rate limiting restricts excessive API requests.
- Parameterized SQL queries help prevent SQL injection.
- Server-side validation checks submitted application data.
- JSON request size is limited to 10 KB.
- Error handling middleware manages API errors.

## Testing

Run automated tests using:

```bash
npm test
```

### Reported Test Results

The existing Jest test suite contains four passing tests:

1. GET internships should return HTTP 200.
2. GET internships should return data.
3. Invalid internship ID should return HTTP 404.
4. Invalid pagination should return HTTP 400.

**Reported result: 4 tests passed, 0 failed.**

Refer to `TEST-REPORT.md` for the test report.

## Database

The project uses SQLite with better-sqlite3 for database operations.

The database stores internship and application information.

## Future Enhancements

- Cloud deployment.
- User authentication and authorization.
- Advanced internship search.
- Admin dashboard improvements.
- Enhanced monitoring and logging.

## Author

**DHANYA SHREE K**

## Repository

https://github.com/dhanyashree15/Internship-Board

## Project Walkthrough Video

Watch the Internship Board project demonstration:

[Watch Walkthrough Video](https://drive.google.com/file/d/1wQcrxJ7S7Zbl_dWvYMdfU-061rPttvNe/view?usp=sharing)
