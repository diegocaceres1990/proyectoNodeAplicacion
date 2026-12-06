-- datos de demo para probar el proyecto, va despues de init.sql y antes de datos.sql
-- los dos usuarios tienen la contrasena: test (hash de bcrypt con 10 rondas)

INSERT INTO usuarios (nombre, email, password_hash, rol_id) VALUES
  ('Diego Admin', 'admin@coworking.com', '$2b$10$Y4a7TPli.nkJ8P1JAg7AR.oT6ZxJyCEd9I2hWBq.I.umFHagoOc3u', 1),
  ('Diego Cliente', 'cliente@coworking.com', '$2b$10$Y4a7TPli.nkJ8P1JAg7AR.oT6ZxJyCEd9I2hWBq.I.umFHagoOc3u', 2);

-- dejo los ids fijos para que prueba-concurrencia.js funcione con el mismo ESPACIO_ID
INSERT INTO espacios (id, nombre, descripcion, capacidad, precio_hora, precio_dia, precio_fin_semana, precio_nocturno) VALUES
  ('390da6a6-25d7-4c28-8f2a-2b253310820c', 'Escritorios abiertos', 'Escritorios compartidos con buena luz', 20, 25.00, 150.00, 30.00, 35.00),
  ('b9c3da1a-8cc0-48a3-a208-83f67f5f1507', 'Zona coworking', 'Mesas compartidas junto a la ventana', 12, 20.00, 120.00, 25.00, 30.00),
  ('d23fd8a6-6cfa-46f0-954c-b6834200443b', 'Barra y cafe', 'Mesas altas para trabajar con cafe', 8, 15.00, 90.00, 20.00, 25.00),
  ('7b896ec2-c808-4da7-8ea1-861a10080f80', 'Sala de reuniones', 'Sala con pizarra para equipos', 8, 75.00, 450.00, 90.00, 100.00);

-- las fotos de demo estan en uploads/demo
INSERT INTO imagenes (espacio_id, url, orden) VALUES
  ('390da6a6-25d7-4c28-8f2a-2b253310820c', '/uploads/demo/escritorios.webp', 1),
  ('b9c3da1a-8cc0-48a3-a208-83f67f5f1507', '/uploads/demo/zona-coworking.webp', 1),
  ('d23fd8a6-6cfa-46f0-954c-b6834200443b', '/uploads/demo/barra-cafe.webp', 1),
  ('7b896ec2-c808-4da7-8ea1-861a10080f80', '/uploads/demo/sala-reuniones.webp', 1);
