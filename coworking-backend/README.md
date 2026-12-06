# Coworking - backend

Es mi proyecto final: un sistema para reservar espacios de un coworking (escritorios, salas, etc.).
El cliente ve el catalogo, filtra, reserva por horas o por dias y cancela. El admin gestiona espacios,
facilidades, usuarios y ve las estadisticas de ocupacion.


## Videos

Carpeta en Drive con los 2 videos: https://drive.google.com/drive/folders/1dJ3RhNpaTL1MVkCUfHBxeFfnPjmp_0nr?usp=sharing


## Tecnologias

- Node.js con Express 5 (ESM)
- PostgreSQL 15 en Docker, con pg (Pool) y SQL a mano, sin ORM
- JWT para la sesion y bcrypt para las contrasenas
- zod para validar lo que entra
- multer + file-type + sharp para las imagenes (se guardan en uploads en formato webp)
- Frontend en React + Vite (esta en la carpeta coworking-frontend de este mismo repo)

## Como correrlo

1. Levantar la base de datos (crea las tablas y carga los datos de demo la primera vez):

```
docker compose up -d
```

2. Copiar `.env.example` a `.env` (ahi va la conexion a la base y el JWT_SECRET).
3. Instalar y arrancar:

```
npm install
npm start
```

El servidor queda en http://localhost:3000. Para levantar el frontend ver el README de la carpeta coworking-frontend.

## Usuarios de demo

| Rol | Correo | Contrasena |
| --- | --- | --- |
| Admin | admin@coworking.com | test |
| Cliente | cliente@coworking.com | test |

## Endpoints

| Metodo | Ruta | Quien puede |
| --- | --- | --- |
| POST | /api/auth/registro | Publico |
| POST | /api/auth/login | Publico |
| GET | /api/espacios | Publico (solo activos, con filtros y paginacion) |
| GET | /api/espacios/:id | Publico (solo activos) |
| POST | /api/espacios | Admin (multipart con imagenes) |
| PUT | /api/espacios/:id | Admin (datos, estado y facilidades) |
| GET | /api/facilidades | Publico |
| POST | /api/facilidades | Admin |
| PUT | /api/facilidades/:id | Admin |
| DELETE | /api/facilidades/:id | Admin |
| POST | /api/reservas | Usuario con sesion |
| GET | /api/reservas/mias | Usuario con sesion |
| PATCH | /api/reservas/:id/cancelar | Usuario con sesion (solo las suyas) |
| GET | /api/usuarios/perfil | Usuario con sesion |
| PUT | /api/usuarios/perfil | Usuario con sesion |
| GET | /api/admin/estadisticas?desde=&hasta= | Admin |
| GET | /api/admin/espacios | Admin (todos, activos e inactivos) |
| GET | /api/admin/usuarios | Admin |
| PATCH | /api/admin/usuarios/:id/rol | Admin |

Sin token responde 401, con un rol que no puede responde 403 y si los datos no pasan zod responde 400.

## Prueba de concurrencia

Con el servidor encendido:

```
node scripts/prueba-concurrencia.js
```

Manda dos reservas al mismo tiempo para la Sala de reuniones en el mismo horario: una debe dar 201 y la otra 409.
Si se corre otra vez las dos dan 409 porque el horario ya quedo ocupado.

## Decisiones

- Solo 2 roles (admin y cliente) como dijo el ingeniero en la clase 04, en vez de 3.
- Las imagenes se guardan en el servidor en la carpeta uploads en vez de S3.
- Las fechas se guardan en UTC (TIMESTAMPTZ). El precio se calcula con la hora de Guatemala (UTC-6).
- Precio: cada bloque de 24 horas se cobra con el precio por dia y las horas que sobran hora por hora
  (de 19:00 a 07:00 nocturno, sabado y domingo fin de semana, si no precio normal).
- La doble reserva la evito con una transaccion y SELECT ... FOR UPDATE sobre el espacio.
- Los espacios no se borran: se desactivan (estado 2) para no perder el historial de reservas.
