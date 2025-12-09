-- Datos iniciales para technologies
INSERT INTO technologies (nombre, descripcion, nivel_requerido) VALUES 
('Java', 'Lenguaje de programación orientado a objetos', 1),
('Python', 'Lenguaje de programación de alto nivel', 1),
('JavaScript', 'Lenguaje de programación para desarrollo web', 1),
('React', 'Biblioteca de JavaScript para construir interfaces de usuario', 2),
('Node.js', 'Entorno de ejecución de JavaScript del lado del servidor', 2),
('TypeScript', 'Superconjunto de JavaScript con tipado estático', 2);

-- Datos iniciales para achievements
INSERT INTO achievements (nombre, descripcion, icono, xp_recompensa, es_inicial, nivel_requerido) VALUES 
('Primeros Pasos', 'Completaste tu registro en DevSolve', 'star', 100, true, 1),
('Explorador Novato', 'Completaste tu primera misión', 'school', 150, true, 1),
('Estudiante Dedicado', 'Completaste 5 misiones', 'book', 300, false, 2),
('Maestro Principiante', 'Alcanzaste el nivel 5', 'trophy', 500, false, 5);