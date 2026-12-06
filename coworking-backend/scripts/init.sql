-- Docker lo ejecuta solo la primera vez que se crea el contenedor

-- rol: 1 = admin, 2 = cliente
CREATE TABLE roles (
  id SMALLINT PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL UNIQUE
);

INSERT INTO roles (id, nombre) VALUES (1, 'admin'), (2, 'cliente');

CREATE TABLE usuarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  rol_id SMALLINT NOT NULL REFERENCES roles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- el backend solo manda las opciones del rol del usuario
CREATE TABLE menu_opciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre VARCHAR(50) NOT NULL,
  ruta VARCHAR(100) NOT NULL,
  icono VARCHAR(50),
  texto VARCHAR(50),
  color VARCHAR(50),
  rol_id SMALLINT NOT NULL REFERENCES roles(id)
);

CREATE TABLE espacios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre VARCHAR(150) NOT NULL,
  descripcion TEXT,
  capacidad INTEGER NOT NULL,
  precio_hora NUMERIC(10,2) NOT NULL,
  precio_dia NUMERIC(10,2) NOT NULL,
  precio_fin_semana NUMERIC(10,2) NOT NULL,
  precio_nocturno NUMERIC(10,2) NOT NULL,
  -- estado: 1 = activo, 2 = inactivo
  estado SMALLINT NOT NULL DEFAULT 1 CHECK (estado IN (1, 2)),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE imagenes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  espacio_id UUID NOT NULL REFERENCES espacios(id) ON DELETE CASCADE,
  url VARCHAR(500) NOT NULL,
  orden INTEGER
);

CREATE TABLE facilidades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE espacio_facilidades (
  espacio_id UUID NOT NULL REFERENCES espacios(id) ON DELETE CASCADE,
  facilidad_id UUID NOT NULL REFERENCES facilidades(id) ON DELETE CASCADE,
  PRIMARY KEY (espacio_id, facilidad_id)
);

-- las fechas se guardan en UTC
-- la doble reserva la valido en el backend
CREATE TABLE reservas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES usuarios(id),
  espacio_id UUID NOT NULL REFERENCES espacios(id),
  fecha_inicio TIMESTAMPTZ NOT NULL,
  fecha_fin TIMESTAMPTZ NOT NULL,
  -- estado: 1 = pendiente, 2 = confirmada, 3 = cancelada
  estado SMALLINT NOT NULL DEFAULT 1 CHECK (estado IN (1, 2, 3)),
  precio_total NUMERIC(10,2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (fecha_fin > fecha_inicio)
);

CREATE INDEX idx_reservas_espacio_fechas ON reservas (espacio_id, fecha_inicio, fecha_fin);
