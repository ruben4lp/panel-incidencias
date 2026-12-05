# Panel de incidencias

Aplicación web full stack para gestionar incidencias técnicas, con control de acceso por roles y la seguridad como prioridad de diseño.

Un usuario registra una incidencia (por ejemplo, "El router de la oficina no da internet") y el personal técnico la gestiona hasta cerrarla.

## Funcionalidades

- Registro e inicio de sesión
- Tres roles: `usuario`, `tecnico` y `admin`
- Los usuarios crean incidencias y solo ven las suyas
- Técnicos y administradores ven todas las incidencias y cambian su estado (abierta, en curso, cerrada)
- Cierre de sesión

## Tecnologías

- **Backend:** Node.js, Express, TypeScript, SQLite (better-sqlite3)
- **Frontend:** React, TypeScript, Vite
- **Seguridad:** argon2, JWT, zod, helmet, express-rate-limit

## Medidas de seguridad

| Riesgo                                          | Medida aplicada                                                                                                            |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Contraseñas robadas de la base de datos         | Se guardan cifradas con argon2, nunca en texto plano                                                                       |
| Inyección SQL                                   | Consultas parametrizadas en todo el backend                                                                                |
| Datos malformados o maliciosos                  | Validación de todas las entradas con zod y límite de tamaño de las peticiones                                              |
| Robo de sesión mediante XSS                     | Token JWT en una cookie `httpOnly`, que el JavaScript de la página no puede leer. React escapa el contenido que se muestra |
| CSRF                                            | Cookie con `sameSite: strict`                                                                                              |
| Fuerza bruta contra el login                    | Límite de 10 intentos de registro o login cada 15 minutos por IP                                                           |
| Enumeración de usuarios                         | Mismo mensaje y mismo tiempo de respuesta si el email no existe o la contraseña es incorrecta                              |
| Escalada de privilegios                         | El rol se lee de la base de datos en cada petición y no del token. Los usuarios no pueden elegir su rol al registrarse     |
| IDOR (acceder a datos de otros cambiando un ID) | Una incidencia ajena responde "no encontrada", igual que una inexistente                                                   |
| Manipulación del token JWT                      | Algoritmo fijado a HS256 y caducidad de 1 hora                                                                             |
| Cabeceras HTTP inseguras                        | helmet                                                                                                                     |
| Secretos en el repositorio                      | La clave del JWT va en `.env`, que está en `.gitignore`                                                                    |

## Cómo ejecutarlo en local

Requisitos: Node.js 20 o superior.

### Backend

```
cd backend
npm install
```

Crea un archivo `backend/.env` con una clave secreta aleatoria:

```
JWT_SECRET=una_clave_larga_y_aleatoria
```

Puedes generarla con:

```
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Y arranca el servidor:

```
npm run dev
```

El servidor queda en `http://localhost:3000`.

### Asignar roles

Para convertir a un usuario en técnico o admin (el usuario tiene que estar registrado):

```
cd backend
npx tsx src/asignar-rol.ts correo@ejemplo.com tecnico
```

### Frontend

En otra terminal:

```
cd frontend
npm install
npm run dev
```

La web queda en `http://localhost:5173`.

## Limitaciones conocidas

- Los usuarios nuevos siempre entran con el rol `usuario`. Los roles `tecnico` y `admin` se asignan desde la terminal del servidor, no desde la web. Todavía no hay un panel de administración para hacerlo.
- Todavía no hay tests automáticos.
- No está desplegado en internet.
