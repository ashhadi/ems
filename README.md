# Employee Management System

A small app for an HR team to keep track of employees: list and search them, add someone new, update their details, or remove them.

It's built with SQL Server, a .NET 10 Web API and Angular 21. I mostly work with Angular and Spring Boot, so .NET was the new part for me. The structure felt familiar, though: controllers, services, and EF Core where I'd normally use JPA.

![Employee list](docs/screenshots/list.png)

## Running it locally

You need the [.NET 10 SDK](https://dotnet.microsoft.com/download), Node.js 20.19 or later, and Docker (or your own SQL Server). Run each block from the repository root.

**1. Start SQL Server.** The password below is only an example for local use.

```bash
docker run --name ems-sql -e "ACCEPT_EULA=Y" -e "MSSQL_SA_PASSWORD=Local_Passw0rd" -p 1433:1433 -d mcr.microsoft.com/mssql/server:2022-latest
```

**2. Save the connection string** in .NET user secrets, which are stored outside the repository.

```bash
cd backend/EmployeeManagementSystem.Api
dotnet user-secrets set "ConnectionStrings:Default" "Server=localhost,1433;Database=EmsDb;User Id=sa;Password=Local_Passw0rd;TrustServerCertificate=True"
```

**3. Create the database.** This also adds five departments. SQL Server needs about 30 seconds after step 1 before it accepts connections.

```bash
dotnet tool install --global dotnet-ef --version "10.0.*"
cd backend/EmployeeManagementSystem.Api
dotnet ef database update
```

To create it without EF Core, make an empty database called `EmsDb` and run [database/schema.sql](database/schema.sql) in it.

**4. Add sample employees (optional).** Run [database/sample-data.sql](database/sample-data.sql) in any SQL client, or:

```bash
docker cp database/sample-data.sql ems-sql:/tmp/sample-data.sql
docker exec ems-sql /opt/mssql-tools18/bin/sqlcmd -C -I -S localhost -U sa -P "Local_Passw0rd" -i /tmp/sample-data.sql
```

**5. Start the API** at http://localhost:5277. You can try the endpoints at http://localhost:5277/scalar.

```bash
cd backend/EmployeeManagementSystem.Api
dotnet run
```

**6. Start the frontend** in a second terminal, then open http://localhost:4200.

```bash
cd frontend
npm install
npm start
```

## API

| Method | Endpoint | Success | Errors |
|---|---|---|---|
| GET | `/api/employees` | 200 | |
| GET | `/api/employees/{id}` | 200 | 404 |
| POST | `/api/employees` | 201 | 400, 409 |
| PUT | `/api/employees/{id}` | 204 | 400, 404, 409 |
| DELETE | `/api/employees/{id}` | 204 | 404 |
| GET | `/api/departments` | 200 | |

Validation errors (400) and duplicates (409) use the same format, with messages listed by field:

```json
{
  "title": "One or more validation errors occurred.",
  "status": 409,
  "errors": { "email": ["This email is already in use."] }
}
```

## What I assumed

The brief left a few things open, so this is what I went with:

- HR staff at a small company use it, so the whole list loads at once and the search runs in the browser.
- There's no login because the brief doesn't mention one. A real version would need it, since this shows people's salaries.
- An employee belongs to one department, and the list of departments rarely changes.
- HR decides the employee numbers. A number can't be changed or given to someone else later.
- You add people on or after their first day, so a hire date in the future is treated as a mistake.
- Phone numbers are Malaysian, and salary is per month in ringgit.

## Why I built it this way

### Deleting doesn't really delete

HR often needs old records for audit or payroll questions, so deleting an employee only marks the row as deleted. EF Core then leaves those rows out of every query, which means I can't forget to filter them somewhere. The catch is that personal data stays in the database, so a real system would need a rule for when to remove it for good.

Resigning is different from being deleted. Someone who resigned stays in the list with that status. Delete is more for "this entry shouldn't be here".

### The database decides what's a duplicate

I could check whether an email exists before saving, but two people saving at the same moment could both pass that check. So there's a unique index, and the API turns the database error into a 409 with a message for that field. The form shows it under the email box and keeps what you typed.

The index ignores deleted employees, so someone who comes back can use their old email.

![Duplicate email shown on the form](docs/screenshots/form.png)

### No repository layer

Controllers call services, and services use the `DbContext` directly. EF Core already does what a repository would do, so another layer here would only be more code to read.

### Smaller choices

- Departments have their own table. With free text you end up with both "HR" and "Human Resources".
- Add and edit share one form because the fields are nearly the same.
- The API has separate types for creating and updating. You can only set the employee number when creating, and the status only when updating, because everyone starts as Active.
- The coloured circles in the list go by department, so people in the same team share a colour.
- Length of service is hidden for people who resigned. I don't store their last day, so the number would be wrong.

## What I'd do next

There are no automated tests yet, so I'd start there, with the service and the form. After that:

- Login, and limiting who can see salaries
- A last working day for people who resign
- A `rowversion` column, so two people editing the same employee can't overwrite each other
- A history of who changed what
- Paging, if the list gets long
- Docker Compose, to start everything with one command
