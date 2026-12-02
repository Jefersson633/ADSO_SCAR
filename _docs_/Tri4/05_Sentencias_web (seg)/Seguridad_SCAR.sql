-- ============================================================
-- SCRIPT: 05_seguridad_sgbd.sql - Seguridad y Control de Acceso SCAR
-- Proyecto: SCAR (Sistema de Control, Administración y Registro - Dulce Dip)
-- Entregable: Módulo de Seguridad SGBD y Gestión de Privilegios (Trimestre 4)
-- ============================================================

USE bd_scar;

-- ------------------------------------------------------------
-- 1. CREACIÓN DE USUARIOS DEL MOTOR DE BASE DE DATOS (MySQL)
-- ------------------------------------------------------------
-- Usuario Administrador (Acceso total para la gestión del sistema SCAR)
CREATE USER IF NOT EXISTS 'admin_scar'@'localhost' IDENTIFIED BY 'AdminSCAR2026*';

-- Usuario Vendedor (Acceso operativo limitado para atención al cliente)
CREATE USER IF NOT EXISTS 'vendedor_scar'@'localhost' IDENTIFIED BY 'VendedorSCAR2026*';

-- ------------------------------------------------------------
-- 2. ASIGNACIÓN DE PRIVILEGIOS (DCL - GRANT)
-- ------------------------------------------------------------
-- Otorga todos los privilegios sobre la base de datos bd_scar al Administrador
GRANT ALL PRIVILEGES ON bd_scar.* TO 'admin_scar'@'localhost';

-- Otorga permisos específicos de lectura e inserción/actualización de ventas al Vendedor
GRANT SELECT, INSERT, UPDATE ON bd_scar.VENTAS TO 'vendedor_scar'@'localhost';
GRANT SELECT, INSERT, UPDATE ON bd_scar.DETALLE_DE_VENTAS TO 'vendedor_scar'@'localhost';
GRANT SELECT, INSERT, UPDATE ON bd_scar.DOMICILIOS TO 'vendedor_scar'@'localhost';
GRANT SELECT ON bd_scar.PRODUCTOS TO 'vendedor_scar'@'localhost';
GRANT SELECT ON bd_scar.CATEGORIAS TO 'vendedor_scar'@'localhost';
GRANT SELECT ON bd_scar.REPARTIDORES TO 'vendedor_scar'@'localhost';

-- ------------------------------------------------------------
-- 3. RESTRICCIÓN DE SEGURIDAD (DCL - REVOKE)
-- ------------------------------------------------------------
-- Revoca explícitamente permisos destructivos (DROP, DELETE) al usuario Vendedor
REVOKE DROP, DELETE ON bd_scar.* FROM 'vendedor_scar'@'localhost';

-- Aplica inmediatamente los cambios de privilegios en el motor de base de datos
FLUSH PRIVILEGES;

-- ------------------------------------------------------------
-- 4. VERIFICACIÓN Y AUDITORÍA DE CONTRASEÑAS ENCRIPTADAS (HASH SHA1)
-- ------------------------------------------------------------
-- Consulta de auditoría para verificar la seguridad de los hashes almacenados
SELECT 
    u.usuario_id,
    u.usuario_correo,
    u.usuario_contraseña AS hash_clave_almacenado,
    r.rol_nombre
FROM bd_scar.USUARIOS AS u
INNER JOIN bd_scar.ROLES AS r 
    ON u.ROLES_rol_id = r.rol_id;

-- ------------------------------------------------------------
-- 5. PRUEBA DE AUTENTICACIÓN SEGURA (VERIFICACIÓN DE LOGIN)
-- ------------------------------------------------------------
-- Ejemplo de comparación entre texto plano ('12345') y el Hash SHA1
SELECT 
    usuario_id,
    usuario_correo,
    IF(usuario_contraseña = SHA1('12345'), 'Autenticación Exitosa', 'Clave Incorrecta') AS estado_autenticacion
FROM bd_scar.USUARIOS
WHERE usuario_correo = 'cliente@dulcedip.com';
