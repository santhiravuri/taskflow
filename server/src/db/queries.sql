-- Reusable SQL queries for TaskFlow

-- Query 1: Count tasks per column for a given board
-- Parameters: $1 = board_id
SELECT
  c.id AS column_id,
  c.name AS column_name,
  COUNT(t.id) AS task_count
FROM columns c
LEFT JOIN tasks t ON t.column_id = c.id
WHERE c.board_id = $1
GROUP BY c.id, c.name, c.position
ORDER BY c.position;


-- Query 2: Retrieve tasks with a given priority ordered by newest first (for a board)
-- Parameters: $1 = priority ('Low'|'Medium'|'High'), $2 = board_id
SELECT
  t.id,
  t.title,
  t.description,
  t.priority,
  t.created_at,
  c.id AS column_id,
  c.name AS column_name
FROM tasks t
JOIN columns c ON t.column_id = c.id
WHERE t.priority = $1 AND c.board_id = $2
ORDER BY t.created_at DESC;
