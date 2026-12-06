-- datos de la Fase 4, lo corro una vez despues de init.sql y seed.sql

-- catalogo de facilidades
INSERT INTO facilidades (nombre) VALUES
  ('Proyector'),
  ('Fibra Optica'),
  ('Pantalla Verde'),
  ('Pizarra');

-- facilidades de cada espacio, busco los ids por nombre
INSERT INTO espacio_facilidades (espacio_id, facilidad_id) VALUES
  ((SELECT id FROM espacios WHERE nombre = 'Escritorios abiertos'), (SELECT id FROM facilidades WHERE nombre = 'Fibra Optica')),
  ((SELECT id FROM espacios WHERE nombre = 'Zona coworking'), (SELECT id FROM facilidades WHERE nombre = 'Fibra Optica')),
  ((SELECT id FROM espacios WHERE nombre = 'Zona coworking'), (SELECT id FROM facilidades WHERE nombre = 'Pizarra')),
  ((SELECT id FROM espacios WHERE nombre = 'Barra y cafe'), (SELECT id FROM facilidades WHERE nombre = 'Fibra Optica')),
  ((SELECT id FROM espacios WHERE nombre = 'Sala de reuniones'), (SELECT id FROM facilidades WHERE nombre = 'Proyector')),
  ((SELECT id FROM espacios WHERE nombre = 'Sala de reuniones'), (SELECT id FROM facilidades WHERE nombre = 'Fibra Optica')),
  ((SELECT id FROM espacios WHERE nombre = 'Sala de reuniones'), (SELECT id FROM facilidades WHERE nombre = 'Pantalla Verde')),
  ((SELECT id FROM espacios WHERE nombre = 'Sala de reuniones'), (SELECT id FROM facilidades WHERE nombre = 'Pizarra'));

-- opciones del menu por rol: 1 = admin, 2 = cliente
INSERT INTO menu_opciones (nombre, ruta, texto, color, rol_id) VALUES
  ('panel_admin', '/admin', 'Panel admin', '#aa3bff', 1),
  ('admin_espacios', '/admin/espacios', 'Espacios', '#aa3bff', 1),
  ('admin_facilidades', '/admin/facilidades', 'Facilidades', '#aa3bff', 1),
  ('admin_usuarios', '/admin/usuarios', 'Usuarios', '#aa3bff', 1),
  ('mi_perfil', '/perfil', 'Mi perfil', '#aa3bff', 1),
  ('mis_reservas', '/mis-reservas', 'Mis reservas', '#aa3bff', 2),
  ('mi_perfil', '/perfil', 'Mi perfil', '#aa3bff', 2);
