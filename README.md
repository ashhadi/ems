# Employee Management System

A small app to list, add, edit and delete employees.

| Layer | Technology |
|---|---|
| Database | SQL Server 2022, EF Core migrations |
| Backend | ASP.NET Core Web API on .NET 10 |
| Frontend | Angular 21, Reactive Forms, Angular Material |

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

## Assumptions

- The app is an internal tool for HR staff at a small company, so the list isn't paged.
- Login is outside the brief. In production, the API would need authentication, and only HR roles should see salaries.
- Each employee belongs to one department. Departments are fixed reference data.
- HR assigns employee numbers. They can't be changed and are never reused.
- Employees are added on or after their first day, so the hire date can't be in the future.
- Phone numbers are Malaysian, and salaries are monthly amounts in ringgit.

## Design decisions

**Soft delete.** Deleting an employee sets `IsDeleted` instead of removing the row, because HR records are often needed later for audit or payroll questions. A query filter hides deleted rows everywhere, so no query can forget the condition. The downside is that personal data stays in the database, so a real system would need a retention policy.

**Status is separate from delete.** An employee who resigned is still a valid record and stays in the list as "Resigned". Delete is for removing an entry from the system.

**Unique values are enforced by the database.** Checking for a duplicate email in code would let two simultaneous requests both pass. The unique index decides, and the API turns its error into a 409. The email index covers only employees who aren't deleted, so a returning employee can use the same email again.

**Departments have their own table.** With free text, "HR" and "Human Resources" would become two departments.

**Controller → Service → DbContext.** Controllers handle HTTP and services hold the logic. There's no repository layer because EF Core's `DbSet` already does that job, and another layer would add code without a benefit at this size.

**Separate request and response types.** The API never exposes the database entity. Creating and updating also use different types: the employee number is accepted only on create, and the status only on update, because new employees always start as Active.

**Validation on both sides.** The Angular form gives quick feedback. The API checks everything again because it can't trust the client.

**Server errors appear on the form.** A 400 or 409 from the API is shown under the field it belongs to, so the user can see what to fix without losing their input.

![Duplicate email shown on the form](docs/screenshots/form.png)

**One form for add and edit.** The fields and rules are nearly the same, so one component handles both and they can't drift apart.

**Every screen handles failure.** The list and form show a message with a "Try again" button if the API can't be reached. Delete asks for confirmation first, and treats a 404 as already deleted.

## With more time

- Login and role-based access
- Automated tests for the service and the form
- Paging, sorting and search in the list
- A `rowversion` column, so two people editing the same employee can't overwrite each other
- A record of who changed what, and when
- Docker Compose to start everything with one command
