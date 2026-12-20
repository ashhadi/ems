USE EmsDb;

INSERT INTO Employees
    (EmployeeNo, FirstName, LastName, Email, Phone, Position, Salary, HireDate, Status, DepartmentId, IsDeleted, CreatedAt)
VALUES
    ('EMP001', 'Aisyah', 'Rahman', 'aisyah.rahman@example.com', '012-3456789', 'Software Engineer', 6500.00, '2024-03-01', 'Active', 1, 0, SYSDATETIMEOFFSET()),
    ('EMP002', 'Wei Ming', 'Tan', 'weiming.tan@example.com', NULL, 'Claims Executive', 4800.00, '2023-07-15', 'OnLeave', 2, 0, SYSDATETIMEOFFSET()),
    ('EMP003', 'Priya', 'Nair', 'priya.nair@example.com', '019-8765432', 'Underwriter', 5200.00, '2022-01-10', 'Active', 3, 1, SYSDATETIMEOFFSET());