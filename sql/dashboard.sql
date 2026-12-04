DROP PROCEDURE IF EXISTS sp_dashboard_summary;

DELIMITER $$

CREATE PROCEDURE sp_dashboard_summary()
BEGIN
    SELECT
        (SELECT COUNT(*)
         FROM people
         WHERE deleted_at IS NULL) AS total_personas,

        (SELECT COUNT(*)
         FROM users
         WHERE deleted_at IS NULL) AS total_usuarios;
END $$

DELIMITER ;