# TaskFlow Interview Assignment

> **Interview use only:** This repository contains errors that have been added intentionally for this interview. Do not use, deploy, or include this project in production or any other use case.

## Project Overview

TaskFlow is a task management application. Authenticated users can create, view, update, and delete their own tasks. The repository includes a frontend application and a Node.js backend with automated backend tests.

Your assignment is to identify and fix the issues in the update and delete task functionality. Preserve the intended application behavior and do not modify, remove, or skip the existing tests.

## Tasks

### 1. Fix the Update Task Function

The update task functionality does not correctly handle the normal update flow. Review the implementation, identify all issues affecting task lookup, authorization, accepted fields, and persistence, and fix them without changing the API contract.

**Endpoint**

```http
PUT /api/tasks/:id
Authorization: Bearer <token>
Content-Type: application/json
```

**Input format**

Send a JSON object containing one or more fields to update:

```json
{
  "title": "Updated task title",
  "description": "Updated task description",
  "status": "in-progress",
  "priority": "high",
  "dueDate": "2026-09-01T00:00:00.000Z"
}
```

The `:id` value is the task ID. Only the task owner may update the task.

**Expected successful response**

Status: `200 OK`

```json
{
  "_id": "<task-id>",
  "title": "Updated task title",
  "description": "Updated task description",
  "status": "in-progress",
  "priority": "high",
  "dueDate": "2026-09-01T00:00:00.000Z",
  "owner": "<user-id>"
}
```

The response represents the saved, updated task. The implementation should return `404` when the task does not exist and `403` when the authenticated user does not own it.

### 2. Fix the Delete Task Function

The delete task functionality does not correctly identify the task from the route parameter. Review the implementation and fix the lookup so that an owner can delete their task, while authorization and not-found behavior remain correct.

**Endpoint**

```http
DELETE /api/tasks/:id
Authorization: Bearer <token>
```

The `:id` value is the task ID. The request has no body. Only the task owner may delete the task.

**Expected successful response**

Status: `200 OK`

```json
{
  "message": "Task deleted successfully",
  "id": "<task-id>"
}
```

The implementation should return `404` when the task does not exist and `403` when the authenticated user does not own it.

## Setup

Complete these steps before starting the assignment:

1. Clone the repository:

   ```bash
   git clone https://github.com/kamlesh0928/interview-assignment
   cd interview-assignment
   ```

2. Install the dependencies for both applications:

   ```bash
   cd backend
   npm install
   cd ../frontend
   npm install
   ```

3. Create a new Git branch for your solution:

   ```bash
   git checkout -b <your-name>
   ```

4. During the interview, obtain the MongoDB connection string and add it to the backend environment configuration as instructed.

5. Start the application:

   ```bash
   npm run dev
   ```

6. Run the backend test suite from the `backend` directory:

   ```bash
   npm run test
   ```

7. When all test cases pass, commit your changes and create a **Pull Request** in this repository.

### The assignment is complete when the existing test suite passes without any test changes or skips.
