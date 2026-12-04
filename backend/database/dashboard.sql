DROP PROCEDURE IF EXISTS account_summary;
DELIMITER //
CREATE PROCEDURE account_summary() BEGIN SELECT status, COUNT(*) AS total FROM users WHERE deleted_at IS NULL GROUP BY status; END //
DELIMITER ;
CALL account_summary();
EXPLAIN SELECT id FROM users WHERE status='BLOCKED' AND deleted_at IS NULL;
