-- Ejecutar en viamatica_db después del seed del backend. No elimina menús existentes.
INSERT INTO menus (code,name,path,sort_order,active,created_at,updated_at) VALUES
('WELCOME','Bienvenida','/welcome',10,1,NOW(),NOW()),
('PEOPLE','Personas','/persons',20,1,NOW(),NOW()),
('USERS','Usuarios','/users',30,1,NOW(),NOW()),
('IMPORT','Carga masiva','/import',40,1,NOW(),NOW()),
('PROFILE','Mi perfil','/profile',50,1,NOW(),NOW())
ON DUPLICATE KEY UPDATE name=VALUES(name),path=VALUES(path),sort_order=VALUES(sort_order);
INSERT IGNORE INTO menu_role (menu_id,role_id,created_at,updated_at)
SELECT m.id,r.id,NOW(),NOW() FROM menus m CROSS JOIN roles r
WHERE (r.code='ADMIN' AND m.code IN ('WELCOME','PEOPLE','USERS','IMPORT','PROFILE')) OR (r.code='USER' AND m.code='PROFILE');
