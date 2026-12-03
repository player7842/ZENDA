-- 3. SEED local (datos de prueba)
-- =====================================================================
-- Reglas que respeta este seed (H-11):
--   * El grupo "General" solo sirve para inscribir aprendices a la ficha:
--     NO tiene proyecto ni fases.
--   * Cada proyecto cuelga de un grupo de trabajo real y usa exactamente
--     las cinco fases fijas que genera crearProyecto().
--   * Los estados de fase son los que produce el sistema:
--     Pendiente | En revisión | Aprobada | Desaprobada.
--   * Cada evidencia registra su autor (usuario_id).
-- =====================================================================

-- Programas
INSERT INTO programas (codigo_programa, nombre_programa) VALUES
  (2338, 'Análisis y Desarrollo de Software'),
  (2288, 'Desarrollo de Videojuegos'),
  (2515, 'Mantenimiento de Software');

-- Fichas
INSERT INTO fichas (programa_id, numero_ficha, fecha_inicio, fecha_fin, jornada)
SELECT p.programa_id, v.numero, v.di::date, v.df::date, v.jornada
FROM programas p
JOIN (VALUES
  (2338, 2724285, '2024-02-05', '2026-05-29', 'Diurna'),
  (2338, 2724310, '2024-02-05', '2026-05-29', 'Diurna'),
  (2288, 2724290, '2024-07-15', '2026-10-30', 'Tarde'),
  (2515, 2724315, '2024-02-12', '2026-05-30', 'Diurna')
) AS v(cod, numero, di, df, jornada) ON v.cod = p.codigo_programa;

-- Usuarios
-- Contraseñas:
--   admin@zenda.com  -> Admin123!
--   resto            -> Prueba123!
INSERT INTO usuarios (rol, nombre, apellido, correo, contrasena, estado, fecha_creacion, fecha_actualizacion, tipo_documento, numero_documento) VALUES
  ('ADMINISTRADOR', 'Admin',     'Zenda',     'admin@zenda.com',     '$2a$10$KTij7coUz/NPRQwD5KUovO3GebSej8gXw3IJdzIq.UlSD4nYRqmuS', 'Activo', now(), now(), 'CC', '1000000001'),
  ('INSTRUCTOR',    'Felipe',    'Castro',    'felipe@zenda.com',    '$2a$10$g5ohsmihJ4Aikk7xGQl9DOnr76qhVp3IYd4377ItCIJgw3BiaLgB6', 'Activo', now(), now(), 'CC', '1000000002'),
  ('INSTRUCTOR',    'Rosa',      'Silva',     'rosa@zenda.com',      '$2a$10$g5ohsmihJ4Aikk7xGQl9DOnr76qhVp3IYd4377ItCIJgw3BiaLgB6', 'Activo', now(), now(), 'CC', '1000000003'),
  ('INSTRUCTOR',    'Pedro',     'Contreras', 'pedro@zenda.com',     '$2a$10$g5ohsmihJ4Aikk7xGQl9DOnr76qhVp3IYd4377ItCIJgw3BiaLgB6', 'Activo', now(), now(), 'CC', '1000000004'),
  ('COORDINADOR',   'Maria',     'Torres',    'maria@zenda.com',     '$2a$10$g5ohsmihJ4Aikk7xGQl9DOnr76qhVp3IYd4377ItCIJgw3BiaLgB6', 'Activo', now(), now(), 'CC', '1000000005'),
  ('COORDINADOR',   'Julian',    'Diaz',      'julian@zenda.com',    '$2a$10$g5ohsmihJ4Aikk7xGQl9DOnr76qhVp3IYd4377ItCIJgw3BiaLgB6', 'Activo', now(), now(), 'CC', '1000000006'),
  ('APRENDIZ',      'Carlos',    'Mendez',    'carlos@zenda.com',    '$2a$10$g5ohsmihJ4Aikk7xGQl9DOnr76qhVp3IYd4377ItCIJgw3BiaLgB6', 'Activo', now(), now(), 'CC', '1000000007'),
  ('APRENDIZ',      'Juan',      'Ramirez',   'juan@zenda.com',      '$2a$10$g5ohsmihJ4Aikk7xGQl9DOnr76qhVp3IYd4377ItCIJgw3BiaLgB6', 'Activo', now(), now(), 'CC', '1000000008'),
  ('APRENDIZ',      'Marta',     'Gomez',     'marta@zenda.com',     '$2a$10$g5ohsmihJ4Aikk7xGQl9DOnr76qhVp3IYd4377ItCIJgw3BiaLgB6', 'Activo', now(), now(), 'TI', '1000000009'),
  ('APRENDIZ',      'Laura',     'Perez',     'laura@zenda.com',     '$2a$10$g5ohsmihJ4Aikk7xGQl9DOnr76qhVp3IYd4377ItCIJgw3BiaLgB6', 'Activo', now(), now(), 'CC', '1000000010'),
  ('APRENDIZ',      'Luis',      'Rojas',     'luis@zenda.com',      '$2a$10$g5ohsmihJ4Aikk7xGQl9DOnr76qhVp3IYd4377ItCIJgw3BiaLgB6', 'Activo', now(), now(), 'CC', '1000000011'),
  ('APRENDIZ',      'Ana',       'Lopez',     'ana@zenda.com',       '$2a$10$g5ohsmihJ4Aikk7xGQl9DOnr76qhVp3IYd4377ItCIJgw3BiaLgB6', 'Activo', now(), now(), 'CC', '1000000012'),
  ('APRENDIZ',      'Sofia',     'Herrera',   'sofia@zenda.com',     '$2a$10$g5ohsmihJ4Aikk7xGQl9DOnr76qhVp3IYd4377ItCIJgw3BiaLgB6', 'Activo', now(), now(), 'CC', '1000000013'),
  ('APRENDIZ',      'Camila',    'Ruiz',      'camila@zenda.com',    '$2a$10$g5ohsmihJ4Aikk7xGQl9DOnr76qhVp3IYd4377ItCIJgw3BiaLgB6', 'Activo', now(), now(), 'TI', '1000000014'),
  ('APRENDIZ',      'Jose',      'Sanchez',   'jose@zenda.com',      '$2a$10$g5ohsmihJ4Aikk7xGQl9DOnr76qhVp3IYd4377ItCIJgw3BiaLgB6', 'Activo', now(), now(), 'CC', '1000000015'),
  ('APRENDIZ',      'Diego',     'Cardenas',  'diego@zenda.com',     '$2a$10$g5ohsmihJ4Aikk7xGQl9DOnr76qhVp3IYd4377ItCIJgw3BiaLgB6', 'Activo', now(), now(), 'CC', '1000000016'),
  ('APRENDIZ',      'Valentina', 'Cruz',      'valentina@zenda.com', '$2a$10$g5ohsmihJ4Aikk7xGQl9DOnr76qhVp3IYd4377ItCIJgw3BiaLgB6', 'Activo', now(), now(), 'CC', '1000000017'),
  ('APRENDIZ',      'Sara',      'Vega',      'sara@zenda.com',      '$2a$10$g5ohsmihJ4Aikk7xGQl9DOnr76qhVp3IYd4377ItCIJgw3BiaLgB6', 'Activo', now(), now(), 'CC', '1000000018');

-- Los aprendices del seed aceptan las cuatro condiciones legales.
UPDATE usuarios
SET acepta_terminos = true,
    acepta_privacidad = true,
    acepta_cookies = true,
    acepta_tratamiento_datos = true,
    fecha_aceptacion_legal = now()
WHERE rol = 'APRENDIZ';

-- Instructor ↔ fichas (asignaciones vigentes)
INSERT INTO instructor_ficha (instructor_id, ficha_id)
SELECT u.usuario_id, f.ficha_id
FROM usuarios u, fichas f
WHERE u.correo = 'felipe@zenda.com' AND f.numero_ficha IN (2724285, 2724310);

INSERT INTO instructor_ficha (instructor_id, ficha_id)
SELECT u.usuario_id, f.ficha_id
FROM usuarios u, fichas f
WHERE u.correo = 'rosa@zenda.com'  AND f.numero_ficha IN (2724310, 2724315);

INSERT INTO instructor_ficha (instructor_id, ficha_id)
SELECT u.usuario_id, f.ficha_id
FROM usuarios u, fichas f
WHERE u.correo = 'pedro@zenda.com' AND f.numero_ficha IN (2724290, 2724315);

-- ---------------------------------------------------------------------
-- Grupo "General" por ficha: solo inscripción, SIN proyecto
-- ---------------------------------------------------------------------
INSERT INTO grupos (ficha_id, lider_id, nombre_grupo, codigo_grupo, cupo_maximo, estado_grupo, fecha_creacion, es_general)
SELECT f.ficha_id,
       (SELECT u.usuario_id FROM usuarios u WHERE u.correo = g.lider),
       'General', g.codigo, 50, 'Activo', now(), true
FROM fichas f
JOIN (VALUES
  (2724285, 'GEN-2724285', 'carlos@zenda.com'),
  (2724310, 'GEN-2724310', 'laura@zenda.com'),
  (2724290, 'GEN-2724290', 'sofia@zenda.com'),
  (2724315, 'GEN-2724315', 'diego@zenda.com')
) AS g(numero, codigo, lider) ON g.numero = f.numero_ficha;

-- Todos los aprendices quedan inscritos en el General de su ficha
INSERT INTO integrantes_grupo (grupo_id, usuario_id, estado_integrante, fecha_ingreso)
SELECT gr.grupo_id, u.usuario_id, 'Activo', now()
FROM grupos gr
JOIN fichas f ON f.ficha_id = gr.ficha_id
JOIN usuarios u ON u.correo IN (
  'carlos@zenda.com', 'juan@zenda.com', 'marta@zenda.com',
  'laura@zenda.com', 'luis@zenda.com', 'ana@zenda.com',
  'sofia@zenda.com', 'camila@zenda.com', 'jose@zenda.com',
  'diego@zenda.com', 'valentina@zenda.com', 'sara@zenda.com'
)
WHERE gr.es_general
  AND (
    (f.numero_ficha = 2724285 AND u.correo IN ('carlos@zenda.com', 'juan@zenda.com', 'marta@zenda.com'))
    OR (f.numero_ficha = 2724310 AND u.correo IN ('laura@zenda.com', 'luis@zenda.com', 'ana@zenda.com'))
    OR (f.numero_ficha = 2724290 AND u.correo IN ('sofia@zenda.com', 'camila@zenda.com', 'jose@zenda.com'))
    OR (f.numero_ficha = 2724315 AND u.correo IN ('diego@zenda.com', 'valentina@zenda.com', 'sara@zenda.com'))
  );

-- ---------------------------------------------------------------------
-- Grupos de trabajo (proyectos reales)
-- ---------------------------------------------------------------------
INSERT INTO grupos (ficha_id, lider_id, nombre_grupo, codigo_grupo, cupo_maximo, estado_grupo, fecha_creacion)
SELECT f.ficha_id,
       (SELECT u.usuario_id FROM usuarios u WHERE u.correo = g.lider),
       g.nombre, g.codigo, 5, 'Activo', now()
FROM fichas f
JOIN (VALUES
  (2724285, 'Célula Alfa ADSO',   'PRY-2724285-01', 'carlos@zenda.com'),
  (2724310, 'Célula Beta ADSO',   'PRY-2724310-01', 'laura@zenda.com'),
  (2724290, 'Indie Game Studio',  'PRY-2724290-01', 'sofia@zenda.com'),
  (2724315, 'Equipo Mantenimiento','PRY-2724315-01', 'diego@zenda.com')
) AS g(numero, nombre, codigo, lider) ON g.numero = f.numero_ficha;

-- Integrantes de cada grupo de trabajo (sin sub-roles Scrum)
INSERT INTO integrantes_grupo (grupo_id, usuario_id, estado_integrante, fecha_ingreso)
SELECT gr.grupo_id, u.usuario_id, 'Activo', now()
FROM grupos gr
JOIN (VALUES
  ('PRY-2724285-01', 'carlos@zenda.com'),
  ('PRY-2724285-01', 'juan@zenda.com'),
  ('PRY-2724285-01', 'marta@zenda.com'),
  ('PRY-2724310-01', 'laura@zenda.com'),
  ('PRY-2724310-01', 'luis@zenda.com'),
  ('PRY-2724310-01', 'ana@zenda.com'),
  ('PRY-2724290-01', 'sofia@zenda.com'),
  ('PRY-2724290-01', 'camila@zenda.com'),
  ('PRY-2724290-01', 'jose@zenda.com'),
  ('PRY-2724315-01', 'diego@zenda.com'),
  ('PRY-2724315-01', 'valentina@zenda.com'),
  ('PRY-2724315-01', 'sara@zenda.com')
) AS m(codigo, correo) ON m.codigo = gr.codigo_grupo
JOIN usuarios u ON u.correo = m.correo;

-- Proyectos
INSERT INTO proyectos (grupo_id, nombre_proyecto, descripcion, problema, objetivo, alcance, tecnologias, fecha_inicio, fecha_fin_estimada, estado_proyecto)
SELECT g.grupo_id, p.nombre, p.descripcion, p.problema, p.objetivo, p.alcance, p.tecnologias, p.inicio::date, p.fin::date, p.estado
FROM grupos g
JOIN (VALUES
  ('PRY-2724285-01', 'ZENDA - Sistema de Gestión de Proyectos',
   'Plataforma integral para el control de evidencias académicas y seguimiento de fichas ADSO.',
   'Falta de centralización en el seguimiento de entregables entre aprendices e instructores.',
   'Digitalizar y automatizar el flujo de revisión metodológica por fases.',
   'Módulos para Administrador, Coordinador, Instructor y Aprendiz.',
   'React, Node.js, Express, PostgreSQL', '2024-03-01', '2026-05-15', 'Activo'),
  ('PRY-2724310-01', 'App Móvil Inventario SENA',
   'Aplicación móvil para captura de activos en sedes.',
   'Pérdida de inventario en laboratorios.',
   'Automatizar el registro por código QR.',
   'Módulo Android e iOS.', 'Flutter, Firebase', '2024-01-15', '2025-11-30', 'Finalizado'),
  ('PRY-2724290-01', 'Pixel Quest 2D',
   'Videojuego educativo sobre historia de Colombia.',
   'Poca adopción pedagógica en aulas escolares.',
   'Enseñar historia mediante mecánicas RPG.',
   'Nivel 1 y 2 jugables.', 'Unity, C#', '2024-07-20', '2026-08-15', 'Pausado'),
  ('PRY-2724315-01', 'Sistema de Mantenimiento Preventivo',
   'Registro y programación de mantenimientos de equipos.',
   'Equipos sin historial de mantenimiento.',
   'Programar mantenimientos y reducir fallas.',
   'Inventario, órdenes y reportes.', 'Java, Spring Boot, PostgreSQL', '2024-02-20', '2026-06-30', 'Activo')
) AS p(codigo, nombre, descripcion, problema, objetivo, alcance, tecnologias, inicio, fin, estado) ON p.codigo = g.codigo_grupo;

-- ---------------------------------------------------------------------
-- Fases fijas (mismos nombres que genera crearProyecto)
-- ---------------------------------------------------------------------
INSERT INTO fases (proyecto_id, numero_fase, nombre_fase, estado_fase)
SELECT p.proyecto_id, f.numero, f.nombre, 'Pendiente'
FROM proyectos p
CROSS JOIN (VALUES
  (1, 'FASE 1 - ANALISIS'),
  (2, 'FASE 2 - DISEÑO'),
  (3, 'FASE 3 - DESARROLLO'),
  (4, 'FASE 4 - PRUEBAS'),
  (5, 'FASE 5 - CIERRE/ENTREGA')
) AS f(numero, nombre);

-- ---------------------------------------------------------------------
-- Carpetas y evidencias de ejemplo (con autor registrado)
-- ---------------------------------------------------------------------
INSERT INTO carpetas (fase_id, nombre_carpeta, fecha_creacion)
SELECT f.fase_id, c.nombre, now()
FROM fases f
JOIN proyectos p ON p.proyecto_id = f.proyecto_id
JOIN (VALUES
  ('ZENDA - Sistema de Gestión de Proyectos', 1, 'Documentación de requisitos'),
  ('ZENDA - Sistema de Gestión de Proyectos', 1, 'Diagramas UML'),
  ('ZENDA - Sistema de Gestión de Proyectos', 2, 'Casos de uso'),
  ('App Móvil Inventario SENA', 1, 'Análisis inicial'),
  ('Pixel Quest 2D', 1, 'Documento de análisis')
) AS c(proyecto, numero_fase, nombre)
  ON c.proyecto = p.nombre_proyecto
 AND c.numero_fase = f.numero_fase;

INSERT INTO evidencias (carpeta_id, usuario_id, nombre_evidencia, tipo_evidencia, ubicacion, fecha_subida)
SELECT c.carpeta_id, u.usuario_id, e.nombre, e.tipo, e.ubicacion, now()
FROM carpetas c
JOIN (VALUES
  ('Documentación de requisitos', 'carlos@zenda.com', 'Especificación_SRS_ZENDA.pdf', 'Documento', 'https://zenda-storage.sena.edu.co/evidencias/srs.pdf'),
  ('Diagramas UML', 'juan@zenda.com', 'Diagrama_Componentes.pdf', 'Documento', 'https://zenda-storage.sena.edu.co/evidencias/componentes.pdf'),
  ('Casos de uso', 'marta@zenda.com', 'Diagrama_Casos_Uso.pdf', 'Documento', 'https://zenda-storage.sena.edu.co/evidencias/casos_uso.pdf'),
  ('Análisis inicial', 'laura@zenda.com', 'Analisis_Requerimientos.pdf', 'Documento', 'https://zenda-storage.sena.edu.co/evidencias/analisis.pdf'),
  ('Documento de análisis', 'sofia@zenda.com', 'Analisis_PixelQuest.pdf', 'Documento', 'https://zenda-storage.sena.edu.co/evidencias/pixel.pdf')
) AS e(carpeta, correo, nombre, tipo, ubicacion) ON e.carpeta = c.nombre_carpeta
JOIN usuarios u ON u.correo = e.correo;

-- Evaluaciones: la de Casos de Uso tiene dos registros para demostrar el
-- historial (H-06). La vigente es siempre la más reciente.
INSERT INTO evaluaciones (evidencia_id, instructor_id, resultado, fecha_evaluacion)
SELECT e.evidencia_id, u.usuario_id, v.resultado, now() - (v.dias || ' days')::interval
FROM evidencias e
JOIN (VALUES
  ('Especificación_SRS_ZENDA.pdf', 'felipe@zenda.com', 'APROBADO', 40),
  ('Diagrama_Componentes.pdf',     'felipe@zenda.com', 'APROBADO', 20),
  ('Diagrama_Casos_Uso.pdf',       'felipe@zenda.com', 'REPROBADO', 15),
  ('Diagrama_Casos_Uso.pdf',       'rosa@zenda.com',   'APROBADO', 5),
  ('Analisis_Requerimientos.pdf',  'felipe@zenda.com', 'APROBADO', 30)
) AS v(evidencia, correo, resultado, dias) ON v.evidencia = e.nombre_evidencia
JOIN usuarios u ON u.correo = v.correo;

-- ---------------------------------------------------------------------
-- Estados derivados: se aplican las funciones SQL de cascada.
-- ---------------------------------------------------------------------
SELECT zenda_recalcular_carpeta(carpeta_id) FROM carpetas;
SELECT zenda_recalcular_fase(fase_id) FROM fases;

-- Observaciones del instructor
INSERT INTO observaciones (evidencia_id, proyecto_id, instructor_id, titulo, descripcion, fecha_observacion)
SELECT e.evidencia_id, p.proyecto_id, u.usuario_id, o.titulo, o.descripcion, now() - (o.dias || ' days')::interval
FROM evidencias e
JOIN proyectos p ON p.nombre_proyecto = 'ZENDA - Sistema de Gestión de Proyectos'
JOIN (VALUES
  ('Diagrama_Casos_Uso.pdf', 'felipe@zenda.com', 'Ajustar actores del caso de uso',
   'El diagrama debe separar los actores administrativos de los académicos.', 10),
  ('Especificación_SRS_ZENDA.pdf', 'felipe@zenda.com', 'Requisitos no funcionales incompletos',
   'Falta medir el rendimiento esperado y definir la disponibilidad.', 35)
) AS o(evidencia, correo, titulo, descripcion, dias) ON o.evidencia = e.nombre_evidencia
JOIN usuarios u ON u.correo = o.correo;

-- Tareas del proyecto ZENDA (estados válidos del flujo)
INSERT INTO tareas (proyecto_id, responsable_id, titulo, descripcion, prioridad, estado, fecha_inicio, fecha_limite)
SELECT p.proyecto_id, u.usuario_id, t.titulo, t.descripcion, t.prioridad, t.estado, t.inicio::date, t.limite::date
FROM proyectos p
JOIN (VALUES
  ('carlos@zenda.com', 'Modelado de Base de Datos PostgreSQL', 'Crear el script SQL con restricciones e índices', 'Alta', 'Finalizada', '2024-03-02', '2024-03-15'),
  ('marta@zenda.com',  'Creación de Componentes UI en React', 'Layout del Panel de Coordinador y Admin', 'Media', 'Confirmada', '2024-03-10', '2024-03-28'),
  ('juan@zenda.com',   'Integración de Autenticación JWT', 'Conectar el Login con el Backend en Node.js', 'Alta', 'Pendiente', '2024-04-01', '2024-04-15'),
  ('juan@zenda.com',   'Pruebas de la API de proyectos', 'Casos positivos y negativos con Supertest', 'Media', 'En proceso', '2024-04-05', '2024-04-20')
) AS t(correo, titulo, descripcion, prioridad, estado, inicio, limite) ON true
JOIN usuarios u ON u.correo = t.correo
WHERE p.nombre_proyecto = 'ZENDA - Sistema de Gestión de Proyectos';

-- Observación pedagógica de coordinación sobre otro proyecto
INSERT INTO observaciones (proyecto_id, instructor_id, titulo, descripcion, fecha_observacion)
SELECT p.proyecto_id, u.usuario_id,
       'Revisión pedagógica pendiente',
       'El grupo registra más de 15 días sin subir evidencias en la fase de planeación.',
       now() - interval '8 days'
FROM proyectos p, usuarios u
WHERE p.nombre_proyecto = 'Pixel Quest 2D' AND u.correo = 'pedro@zenda.com';
