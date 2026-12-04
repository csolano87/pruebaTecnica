# Prueba Técnica Senior – VIAMATICA

## 1. Descripción del proyecto

Sistema web para la administración de personas, usuarios, roles, autenticación y control de sesiones.

La solución está desarrollada mediante una arquitectura cliente-servidor, utilizando Laravel para la API REST, React con TypeScript para el frontend y MySQL como motor de base de datos.

## 2. Tecnologías utilizadas

### Backend

- PHP.
- Laravel.
- Laravel Sanctum.
- Eloquent ORM.
- MySQL.
- Composer.
- PHPUnit.

### Frontend

- React.
- TypeScript.
- Vite.
- TanStack Query.
- TanStack Router.
- TanStack Table.
- Axios.
- Diseño responsive.

### Herramientas de desarrollo

- Git y GitHub.
- Visual Studio Code.
- Postman.
- MySQL Workbench.

## 3. Estructura del proyecto

```text
Prueba_tecnica/
├── backend/
├── fron_react/
├── sql/
│   ├── dashboard.sql
│   └── menus.sql
├── evidencias/
├── .gitignore
└── README.md
```

## 4. Arquitectura de la solución

Se implementó una arquitectura con separación de responsabilidades:

- **Controllers:** recepción de solicitudes HTTP y validaciones.
- **Services:** procesamiento de reglas de negocio.
- **Models:** acceso y persistencia de datos mediante Eloquent.
- **Middleware:** autenticación y validación de sesiones.
- **Routes:** definición de endpoints REST.
- **Migrations:** administración de la estructura de base de datos.
- **Seeders:** generación de datos iniciales.
- **Frontend:** componentes reutilizables, interfaces TypeScript y rutas protegidas.

## 5. Funcionalidades implementadas

- Inicio de sesión mediante correo electrónico o nombre de usuario.
- Autenticación mediante Laravel Sanctum.
- Control de una sesión activa por usuario.
- Bloqueo de cuenta después de tres intentos fallidos consecutivos.
- Desbloqueo administrativo de usuarios comunes.
- Registro de intentos de autenticación.
- Administración de personas.
- Administración de usuarios.
- Generación automática de correo electrónico.
- Validación de contraseñas y nombres de usuario.
- Validación de identificaciones.
- Restricción de una cuenta por persona.
- Menú dinámico asociado a roles.
- Dashboard administrativo.
- Carga masiva de cuentas mediante CSV.
- Paginación, búsqueda y ordenamiento desde el servidor.
- Auditoría de operaciones administrativas.
- Eliminación lógica de registros.
- Interfaz responsive.

## 6. Requisitos previos

Para ejecutar el proyecto se requiere:

- PHP compatible con la versión de Laravel.
- Composer.
- Node.js compatible con la versión de Vite.
- NPM.
- MySQL.
- Git.
- Extensiones PHP requeridas por Laravel.

Las versiones de las dependencias se encuentran definidas en los archivos composer.json y package.json.

## 7. Instalación y ejecución en Linux

### 7.1. Clonar el repositorio

```bash
git clone https://github.com/csolano87/pruebaTecnica.git
cd Prueba_tecnica
```

### 7.2. Crear la base de datos

```bash
mysql -u root -p
```

```sql
CREATE DATABASE viamatica_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

### 7.3. Configurar el backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Configurar las siguientes variables en el archivo .env:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=viamatica_db
DB_USERNAME=root
DB_PASSWORD=
```

Las credenciales deben ajustarse al ambiente local del evaluador.

### 7.4. Configurar permisos en Linux

```bash
chmod -R ug+rwX storage bootstrap/cache
```

El usuario que ejecuta PHP debe disponer de permisos de escritura sobre estos directorios.

No se recomienda utilizar permisos 777.

### 7.5. Ejecutar migraciones y seeders

```bash
php artisan optimize:clear
php artisan migrate --seed
```

Verificar las migraciones:

```bash
php artisan migrate:status
```

### 7.6. Ejecutar scripts SQL

Desde la carpeta principal del proyecto:

```bash
mysql -u root -p viamatica_db < sql/dashboard.sql
mysql -u root -p viamatica_db < sql/menus.sql
```

Estos scripts complementan la configuración inicial de la base de datos.

### 7.7. Iniciar el backend

```bash
cd backend
php artisan serve --host=127.0.0.1 --port=8000
```

URL de la API:

http://127.0.0.1:8000/api

### 7.8. Configurar el frontend

Abrir una nueva terminal desde la carpeta principal:

```bash
cd fron_react
npm ci
npm run dev
```

Si se requiere configuración adicional, utilizar las variables de entorno definidas en el archivo .env.example del frontend.

URL de la aplicación:

http://localhost:5173

### 7.9. Compilar el frontend

```bash
npm run build
```

## 8. Credenciales de prueba

Los usuarios iniciales se generan mediante los seeders.

| Rol | Usuario | Contraseña |
|---|---|---|
| Administrador | Admin2026 | Demo!2026 |
| Usuario común | Usuario2026 | Demo!2026 |

Estas credenciales son exclusivamente para fines de desarrollo y evaluación.

## 9. Base de datos y scripts SQL

Se seleccionó MySQL como motor de base de datos.

La estructura se administra mediante migraciones de Laravel, utilizando claves primarias, claves foráneas, restricciones únicas e índices.

### Procedimiento almacenado

El archivo sql/dashboard.sql contiene el procedimiento almacenado sp_dashboard_summary, encargado de consultar la cantidad de personas y usuarios que no han sido eliminados lógicamente.

Para ejecutar el procedimiento:

```sql
CALL sp_dashboard_summary();
```

El procedimiento se proporciona como una alternativa de consulta directamente desde la base de datos. Actualmente, el dashboard de la aplicación obtiene sus indicadores mediante Eloquent ORM.

### Análisis de consultas

Se incluye una consulta EXPLAIN para analizar el plan de ejecución de una búsqueda por nombre de usuario.

```sql
EXPLAIN
SELECT id, username, email
FROM users
WHERE username = 'Admin2026'
AND deleted_at IS NULL;
```

El índice único del nombre de usuario permite prevenir duplicados y facilita las consultas de autenticación.

La validación efectiva del plan de ejecución depende de los resultados obtenidos en MySQL.

### Menús dinámicos

El archivo sql/menus.sql contiene la configuración complementaria de opciones de menú y su asociación con los roles correspondientes.

## 10. Carga masiva de usuarios

La carga masiva permite registrar cuentas de usuario mediante archivos CSV.

El formato requerido es:

```csv
identification,username,password
0912345678,Carlos2026,Demo!2026
```

Consideraciones:

- La persona debe estar previamente registrada.
- La persona no debe tener una cuenta asociada.
- La identificación debe conservar los ceros iniciales.
- El nombre de usuario debe cumplir las reglas de validación.
- La contraseña debe cumplir las políticas de seguridad.
- El archivo debe estar separado por comas.
- Se genera un resultado individual por cada fila procesada.
- Los registros duplicados son rechazados.

## 11. Seguridad

Para el desarrollo de la solución se consideraron los siguientes mecanismos:

- Almacenamiento de contraseñas mediante hash.
- Autenticación mediante tokens.
- Validación de datos desde el servidor.
- Control de acceso por roles.
- Control de propiedad de recursos.
- Restricción de sesiones simultáneas.
- Revocación de tokens de autenticación.
- Bloqueo por intentos fallidos.
- Auditoría de operaciones.
- Restricciones de integridad en la base de datos.
- Uso de transacciones en operaciones críticas.
- Exclusión de archivos sensibles mediante .gitignore.

## 12. Pruebas automatizadas

El backend incluye pruebas iniciales relacionadas con autenticación, control de sesiones y bloqueo de usuarios.

Se recomienda configurar una base de datos independiente para las pruebas, evitando afectar los datos del ambiente de desarrollo.

Para ejecutar las pruebas:

```bash
cd backend
php artisan test
```

Para ejecutar las pruebas de autenticación:

```bash
php artisan test --filter=AuthenticationTest
```

Para verificar la compilación del frontend:

```bash
cd fron_react
npm run build
```

La compilación del frontend no sustituye las pruebas automatizadas funcionales.

## 13. Diagnóstico de errores en Linux

### Consultar logs de Laravel

```bash
tail -n 100 storage/logs/laravel.log
```

### Monitorear logs en tiempo real

```bash
tail -f storage/logs/laravel.log
```

### Buscar errores

```bash
grep -i "error" storage/logs/laravel.log
```

### Limpiar caché de Laravel

```bash
php artisan optimize:clear
```

### Consultar rutas disponibles

```bash
php artisan route:list --path=api
```

### Verificar migraciones

```bash
php artisan migrate:status
```

### Verificar versiones instaladas

```bash
php -v
composer --version
node -v
npm -v
mysql --version
git --version
```

Los comandos de Laravel deben ejecutarse desde el directorio backend.

## 14. Decisiones técnicas

| Decisión | Justificación |
|---|---|
| MySQL | Compatibilidad con Laravel y administración de datos relacionales. |
| Laravel Sanctum | Administración de tokens y revocación de accesos. |
| Eloquent ORM | Mantenibilidad y reducción del acoplamiento con la base de datos. |
| Transacciones | Garantizar la integridad de operaciones críticas. |
| Soft Delete | Conservar información histórica de registros eliminados. |
| Restricciones únicas | Prevenir duplicados e inconsistencias. |
| TypeScript | Definir contratos de datos y reducir errores de tipado. |
| TanStack Query | Administrar consultas, mutaciones y caché. |
| TanStack Router | Organizar la navegación y las rutas de la aplicación. |
| TanStack Table | Facilitar la presentación de datos tabulares. |
| CSV | Simplificar la importación masiva de cuentas. |
| Identificación personal | Evitar exponer identificadores internos durante la importación. |
| Repositorio único | Facilitar la entrega, instalación y evaluación de ambos proyectos. |

## 15. Riesgos y limitaciones

- La solución fue desarrollada utilizando MySQL.
- No se ha verificado la compatibilidad con PostgreSQL ni SQL Server.
- La carga masiva requiere personas previamente registradas.
- La importación admite archivos CSV separados por comas.
- Los archivos de importación contienen contraseñas y deben manejarse de forma segura.
- El procedimiento almacenado se proporciona como alternativa SQL y no está integrado directamente al dashboard.
- La recuperación de contraseña requiere configurar un servicio de correo electrónico.
- La cobertura de pruebas automatizadas es parcial.
- La solución no ha sido desplegada en producción.
- La instalación en Linux requiere una validación adicional en dicho ambiente.

## 16. Requisitos pendientes y mejoras futuras

Debido al alcance y tiempo establecido para la evaluación técnica, se identificaron las siguientes mejoras:

- Implementar importación directa de archivos XLSX.
- Permitir el registro simultáneo de personas y cuentas mediante carga masiva.
- Completar las funcionalidades de edición de perfil del usuario común.
- Ampliar la granularidad de los permisos.
- Ampliar la auditoría de expiración y recuperación de sesiones.
- Completar la información de última sesión en la pantalla de bienvenida.
- Configurar y verificar el envío real de correos de recuperación.
- Ampliar las pruebas automatizadas de permisos, duplicados y concurrencia.
- Implementar pruebas automatizadas del frontend.
- Completar la validación del rendimiento de consultas e índices.

## 17. Control de versiones

El