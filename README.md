# To-Do List

A simple single-user to-do list. Add, edit, complete and delete tasks. Completed tasks stay in the list with a strikethrough.

The React page does every create, read, update and delete through a JSON API at `/api/tasks`. Tasks are stored in MySQL. There is no login.

## Tech stack

- **Backend:** Laravel 13 (PHP 8.3+), Eloquent ORM
- **Database:** MySQL
- **Frontend:** React 19 with Vite and Tailwind CSS, mounted in a single Blade view

## Requirements

- PHP 8.3 or newer and Composer
- MySQL
- Node.js and npm

## Setup

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/papap7/todo-app.git
   cd todo-app
   composer install
   npm install
   ```

2. Create the environment file and app key:

   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

3. Create the MySQL database:

   ```bash
   mysql -u root -e "CREATE DATABASE todo_app"
   ```

   If your MySQL user or password is different, update `DB_USERNAME` and `DB_PASSWORD` in `.env`.

4. Create the tables:

   ```bash
   php artisan migrate
   ```

5. Start the app (two terminals):

   ```bash
   php artisan serve
   ```

   ```bash
   npm run dev
   ```

   Open http://localhost:8000.

## API

All endpoints accept and return JSON. Send `Accept: application/json`.

| Method | Endpoint | Body | Response |
|---|---|---|---|
| GET | `/api/tasks` | | `200` list of tasks, newest first |
| POST | `/api/tasks` | `{ "title": "Buy milk" }` | `201` the new task |
| GET | `/api/tasks/{id}` | | `200` one task |
| PATCH | `/api/tasks/{id}` | `{ "title": "..." }` and/or `{ "is_done": true }` | `200` the updated task |
| DELETE | `/api/tasks/{id}` | | `204` no content |

A missing or too long title returns `422` with the validation errors. An unknown id returns `404`.

Example task:

```json
{
  "id": 1,
  "title": "Buy milk",
  "is_done": false,
  "created_at": "2026-12-17T05:49:36.000000Z",
  "updated_at": "2026-12-17T05:49:36.000000Z"
}
```

## Where the code is

| File | What it does |
|---|---|
| `database/migrations/*_create_tasks_table.php` | `tasks` table: `id`, `title`, `is_done`, timestamps |
| `app/Models/Task.php` | Eloquent model: fillable fields and the `is_done` boolean cast |
| `routes/api.php` | `Route::apiResource('tasks', ...)` registers the API routes |
| `app/Http/Controllers/Api/TaskController.php` | Validation and CRUD logic |
| `routes/web.php` + `resources/views/app.blade.php` | Serves the page that mounts React |
| `resources/js/App.jsx` | The React to-do list UI |
