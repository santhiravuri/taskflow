-- Seed data for TaskFlow
BEGIN;

-- Single board
INSERT INTO boards (id, name, created_at) VALUES (1, 'Personal Board', NOW());

-- Standard columns for the board
INSERT INTO columns (id, board_id, name, position, created_at) VALUES
  (1, 1, 'To Do', 1, NOW()),
  (2, 1, 'In Progress', 2, NOW()),
  (3, 1, 'Done', 3, NOW());

-- Several tasks with different priorities and created_at timestamps
INSERT INTO tasks (id, column_id, title, description, priority, position, created_at) VALUES
  (1, 1, 'Buy groceries', 'Milk, eggs, bread', 'Medium', 1, NOW() - INTERVAL '3 days'),
  (2, 1, 'Read book', 'Start chapter 1', 'Low', 2, NOW() - INTERVAL '2 days'),
  (3, 2, 'Implement login', 'Create backend endpoints', 'High', 1, NOW() - INTERVAL '1 day'),
  (4, 3, 'Setup CI', 'Add GitHub Actions workflow', 'Medium', 1, NOW());

-- Ensure serial sequences are in sync
SELECT setval(pg_get_serial_sequence('boards','id'), (SELECT COALESCE(MAX(id),1) FROM boards));
SELECT setval(pg_get_serial_sequence('columns','id'), (SELECT COALESCE(MAX(id),1) FROM columns));
SELECT setval(pg_get_serial_sequence('tasks','id'), (SELECT COALESCE(MAX(id),1) FROM tasks));

COMMIT;
