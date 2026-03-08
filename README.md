# TaskBoard | Mini Task Management System

## Overview

TaskBoard is a production-style mini task management application built using:

- ASP.NET Core Web API (.NET 6+)
- Entity Framework Core
- SQL Server
- Angular Frontend
- Clean Architecture Pattern
- Repository Pattern
- Fluent Validation
- Global Exception Handling Middleware

The project demonstrates backend and frontend integration using REST APIs.

---

## Project Structure

```
TaskBoardSolution
│
├── TaskBoard.API
├── TaskBoard.Application
├── TaskBoard.Domain
├── TaskBoard.Infrastructure
├── TaskBoard.Angular
└── README.md
```

---

## Features

### Backend Features

- Task CRUD Operations
- Task Status Management
- Concurrency Safe Updates (RowVersion)
- Input Validation using FluentValidation
- Global Exception Handling Middleware
- Clean Architecture Layer Separation
- Async Programming Pattern

### Frontend Features

- Angular based UI
- API Integration
- Task Board Display
- Responsive Interface

---

## Architecture

The project follows Clean Architecture principles:

- API Layer → Controllers and Middleware  
- Application Layer → Business Logic, Services, Validation  
- Domain Layer → Entities and Enums  
- Infrastructure Layer → Database and Repository Implementation  

---

## Database Setup

### Connection String Configuration

Update `appsettings.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=YOUR_SERVER;Database=TaskBoardDb;Trusted_Connection=True;"
  }
}
```

---

## Run Database Migration

Open Package Manager Console:

```
Update-Database
```

---

## Running Backend API

```
dotnet run --project TaskBoard.API
```

Swagger UI will be available.

---

## Running Frontend (Angular)

```
cd TaskBoard.Angular
npm install
ng serve
```

Open browser:

```
http://localhost:4200
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|-----------|-------------|
| GET | /api/tasks | Get all tasks |
| GET | /api/tasks/{id} | Get task by ID |
| POST | /api/tasks | Create task |
| PUT | /api/tasks/{id} | Update task |
| PATCH | /api/tasks/{id}/status | Update task status |
| DELETE | /api/tasks/{id} | Delete task |

---

## Validation & Error Handling

- FluentValidation for request validation  
- Custom Exception Middleware for global error handling  

---

## Design Decisions

- Clean Architecture separation  
- Repository Pattern  
- Async programming  
- DTO-based API communication  
- Concurrency protection using RowVersion  

---

## Completed Features

✅ Backend CRUD APIs  
✅ Angular frontend integration  
✅ Middleware pipeline  
✅ Validation layer  
✅ Database migration support  
✅ Concurrency handling  

---

## Author

TaskBoard Mini Project

---

## Note

This project is developed as a mini assignment demonstration.
