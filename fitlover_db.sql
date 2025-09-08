CREATE DATABASE IF NOT EXISTS fitlover;
USE fitlover;
-- ========================================
-- Usuarios
-- ========================================
CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  apellidos VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  resetToken VARCHAR(255),
  resetTokenExpires DATETIME
);

-- ========================================
-- Ejercicios (globales para todos los usuarios)
-- ========================================
CREATE TABLE IF NOT EXISTS ejercicios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  descripcion TEXT,
  imagen_url VARCHAR(255),
  video_url VARCHAR(255)
);

-- ========================================
-- Músculos (ej: Bíceps, Tríceps, Pecho, Pierna...)
-- ========================================
CREATE TABLE IF NOT EXISTS musculos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL UNIQUE
);

-- ========================================
-- Partes de los músculos (ej: Cabeza larga, anterior, posterior...)
-- ========================================
CREATE TABLE IF NOT EXISTS partes_musculo (
  id INT AUTO_INCREMENT PRIMARY KEY,
  musculo_id INT NOT NULL,
  nombre VARCHAR(50) NOT NULL,
  FOREIGN KEY (musculo_id) REFERENCES musculos(id) ON DELETE CASCADE
);

-- ========================================
-- Relación Ejercicio - Músculos
-- (un ejercicio puede trabajar varios músculos)
-- ========================================
CREATE TABLE IF NOT EXISTS ejercicio_musculos (
  ejercicio_id INT NOT NULL,
  musculo_id INT NOT NULL,
  PRIMARY KEY (ejercicio_id, musculo_id),
  FOREIGN KEY (ejercicio_id) REFERENCES ejercicios(id) ON DELETE CASCADE,
  FOREIGN KEY (musculo_id) REFERENCES musculos(id) ON DELETE CASCADE
);

-- ========================================
-- Relación Ejercicio - Partes de Músculo
-- (un ejercicio puede trabajar varias partes específicas)
-- ========================================
CREATE TABLE IF NOT EXISTS ejercicio_partes (
  ejercicio_id INT NOT NULL,
  parte_musculo_id INT NOT NULL,
  PRIMARY KEY (ejercicio_id, parte_musculo_id),
  FOREIGN KEY (ejercicio_id) REFERENCES ejercicios(id) ON DELETE CASCADE,
  FOREIGN KEY (parte_musculo_id) REFERENCES partes_musculo(id) ON DELETE CASCADE
);

-- ========================================
-- Anotaciones (cada usuario puede tener sus propias notas en cada ejercicio)
-- ========================================
CREATE TABLE IF NOT EXISTS anotaciones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  ejercicio_id INT NOT NULL,
  nota TEXT,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (ejercicio_id) REFERENCES ejercicios(id) ON DELETE CASCADE
);

-- ========================================
-- Inserts iniciales de músculos
-- ========================================
INSERT INTO musculos (nombre) VALUES
('Pectoral'),
('Bíceps'),
('Tríceps'),
('Hombro'),
('Espalda'),
('Pierna'),
('Glúteo'),
('Abdomen'),
('Todo el cuerpo'),
('Cardio');

-- ========================================
-- Inserts iniciales de partes de músculos
-- ========================================
INSERT INTO partes_musculo (musculo_id, nombre) VALUES
((SELECT id FROM musculos WHERE nombre = 'Bíceps' LIMIT 1), 'Cabeza larga'),
((SELECT id FROM musculos WHERE nombre = 'Bíceps' LIMIT 1), 'Cabeza corta'),
((SELECT id FROM musculos WHERE nombre = 'Tríceps' LIMIT 1), 'Cabeza larga'),
((SELECT id FROM musculos WHERE nombre = 'Tríceps' LIMIT 1), 'Cabeza medial'),
((SELECT id FROM musculos WHERE nombre = 'Tríceps' LIMIT 1), 'Cabeza lateral'),
((SELECT id FROM musculos WHERE nombre = 'Hombro' LIMIT 1), 'Deltoides anterior'),
((SELECT id FROM musculos WHERE nombre = 'Hombro' LIMIT 1), 'Deltoides lateral'),
((SELECT id FROM musculos WHERE nombre = 'Hombro' LIMIT 1), 'Deltoides posterior'),
((SELECT id FROM musculos WHERE nombre = 'Hombro' LIMIT 1), 'Manguito rotador'),
((SELECT id FROM musculos WHERE nombre = 'Pectoral' LIMIT 1), 'Pectoral superior'),
((SELECT id FROM musculos WHERE nombre = 'Pectoral' LIMIT 1), 'Pectoral medio'),
((SELECT id FROM musculos WHERE nombre = 'Pectoral' LIMIT 1), 'Pectoral inferior'),
((SELECT id FROM musculos WHERE nombre = 'Espalda' LIMIT 1), 'Dorsal ancho'),
((SELECT id FROM musculos WHERE nombre = 'Espalda' LIMIT 1), 'Trapecio'),
((SELECT id FROM musculos WHERE nombre = 'Pierna' LIMIT 1), 'Cuádriceps'),
((SELECT id FROM musculos WHERE nombre = 'Pierna' LIMIT 1), 'Isquiotibiales'),
((SELECT id FROM musculos WHERE nombre = 'Pierna' LIMIT 1), 'Aductores'),
((SELECT id FROM musculos WHERE nombre = 'Pierna' LIMIT 1), 'Abductores'),
((SELECT id FROM musculos WHERE nombre = 'Pierna' LIMIT 1), 'Gemelos'),
((SELECT id FROM musculos WHERE nombre = 'Glúteo' LIMIT 1), 'Glúteo mayor'),
((SELECT id FROM musculos WHERE nombre = 'Glúteo' LIMIT 1), 'Glúteo medio'),
((SELECT id FROM musculos WHERE nombre = 'Abdomen' LIMIT 1), 'Recto abdominal "six-pack"'),
((SELECT id FROM musculos WHERE nombre = 'Abdomen' LIMIT 1), 'Oblicuos externos'),
((SELECT id FROM musculos WHERE nombre = 'Abdomen' LIMIT 1), 'Oblicuos internos'),
((SELECT id FROM musculos WHERE nombre = 'Abdomen' LIMIT 1), 'Lumbares');

-- ========================================
-- Rutinas (únicas para cada usuario)
-- ========================================
CREATE TABLE IF NOT EXISTS rutinas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    tipo VARCHAR(50) DEFAULT '',
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    UNIQUE (usuario_id, nombre) -- evita rutinas duplicadas con mismo nombre por usuario
);
-- ========================================
-- Relación Rutina - Ejercicios
-- ========================================
CREATE TABLE IF NOT EXISTS rutina_ejercicios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    rutina_id INT NOT NULL,
    ejercicio_id INT NOT NULL,
    notas TEXT, -- opcional (peso usado, repeticiones, etc.)
    FOREIGN KEY (rutina_id) REFERENCES rutinas(id) ON DELETE CASCADE,
    FOREIGN KEY (ejercicio_id) REFERENCES ejercicios(id) ON DELETE CASCADE,
    UNIQUE (rutina_id, ejercicio_id) -- evita duplicados del mismo ejercicio en una rutina
);

CREATE TABLE IF NOT EXISTS dias_semana (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(20) NOT NULL UNIQUE
);

-- Insertar los días
INSERT INTO dias_semana (nombre) VALUES
('Lunes'),
('Martes'),
('Miércoles'),
('Jueves'),
('Viernes'),
('Sábado'),
('Domingo');

CREATE TABLE IF NOT EXISTS rutina_dias (
    rutina_id INT NOT NULL,
    dia_id INT NOT NULL,
    PRIMARY KEY (rutina_id, dia_id),
    FOREIGN KEY (rutina_id) REFERENCES rutinas(id) ON DELETE CASCADE,
    FOREIGN KEY (dia_id) REFERENCES dias_semana(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS rutina_ejercicio_series (
    id INT AUTO_INCREMENT PRIMARY KEY,
    rutina_ejercicio_id INT NOT NULL,
    dia_id INT NOT NULL, -- día de la semana
    serie_num INT NOT NULL, -- 1, 2, 3, ...
    repeticiones INT NOT NULL,
    peso DECIMAL(5,2) DEFAULT 0,
    FOREIGN KEY (rutina_ejercicio_id) REFERENCES rutina_ejercicios(id) ON DELETE CASCADE,
    FOREIGN KEY (dia_id) REFERENCES dias_semana(id) ON DELETE CASCADE,
    UNIQUE(rutina_ejercicio_id, dia_id, serie_num) -- evita duplicados
);

-- ========================================
-- Insert de ejercicios iniciales de ejemplo
-- ========================================
INSERT INTO ejercicios (nombre, descripcion, imagen_url, video_url) VALUES
('Curl de bíceps con barra Z', 'Ejercicio para trabajar la cabeza larga y corta del bíceps.', 'https://res.cloudinary.com/dkicsjbbb/image/upload/v1739186193/curl_biceps.jpg', ''),
('Press banca', 'Ejercicio básico de pecho, trabaja pectoral mayor y menor, además de tríceps y deltoides anterior.', 'https://res.cloudinary.com/dkicsjbbb/image/upload/v1739186193/press_banca.jpg', '');

-- Relacionar ejercicios con músculos
INSERT INTO ejercicio_musculos (ejercicio_id, musculo_id)
VALUES
(
    (SELECT id FROM ejercicios WHERE nombre = 'Curl de bíceps con barra Z' LIMIT 1),
    (SELECT id FROM musculos WHERE nombre = 'Bíceps' LIMIT 1)
),
(
    (SELECT id FROM ejercicios WHERE nombre = 'Press banca' LIMIT 1),
    (SELECT id FROM musculos WHERE nombre = 'Pectoral' LIMIT 1)
),
(
    (SELECT id FROM ejercicios WHERE nombre = 'Press banca' LIMIT 1),
    (SELECT id FROM musculos WHERE nombre = 'Tríceps' LIMIT 1)
),
(
    (SELECT id FROM ejercicios WHERE nombre = 'Press banca' LIMIT 1),
    (SELECT id FROM musculos WHERE nombre = 'Hombro' LIMIT 1)
);

-- Relacionar ejercicios con partes de músculos
INSERT INTO ejercicio_partes (ejercicio_id, parte_musculo_id)
VALUES
(
    (SELECT id FROM ejercicios WHERE nombre = 'Curl de bíceps con barra Z' LIMIT 1),
    (SELECT id FROM partes_musculo 
     WHERE nombre = 'Cabeza larga' 
       AND musculo_id = (SELECT id FROM musculos WHERE nombre = 'Bíceps' LIMIT 1) 
     LIMIT 1)
),
(
    (SELECT id FROM ejercicios WHERE nombre = 'Curl de bíceps con barra Z' LIMIT 1),
    (SELECT id FROM partes_musculo 
     WHERE nombre = 'Cabeza corta' 
       AND musculo_id = (SELECT id FROM musculos WHERE nombre = 'Bíceps' LIMIT 1) 
     LIMIT 1)
);
