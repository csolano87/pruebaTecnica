# VIAMATICA Frontend
Node 22 recomendado. Ejecutar npm install y npm run dev. Laravel en puerto 8000. Ejecutar menus.sql en viamatica_db. Cerrar sesión Postman antes de iniciar sesión web.
npm run build verifica TypeScript y compila. No se pudieron instalar dependencias en el entorno de generación; pruebas pendientes.
CSV: person_id,username,password; personas existentes. El backend aplica unicidad por fila. No guardar contraseñas reales en Git.
Recuperación: configurar correo Laravel y ResetPassword::createUrlUsing hacia /reset-password?token=...&email=... en frontend.
Token en sessionStorage; considerar cookies HttpOnly para producción. Perfil permite cambiar usuario y contraseña, no datos personales. Última sesión del backend incluye la actual. No hay pruebas automatizadas frontend ni lockfile todavía.
