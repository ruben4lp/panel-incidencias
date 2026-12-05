import db from "./db";

const ROLES = ["usuario", "tecnico", "admin"];

const [email, rol] = process.argv.slice(2);

if (!email || !rol || !ROLES.includes(rol)) {
  console.error("Uso: npm run rol -- correo@ejemplo.com usuario|tecnico|admin");
  process.exit(1);
}

const resultado = db
  .prepare("UPDATE usuarios SET rol = ? WHERE email = ?")
  .run(rol, email.toLowerCase());

if (resultado.changes === 0) {
  console.error("No existe ningún usuario con ese correo");
  process.exit(1);
}

console.log(`El usuario ${email} ahora tiene el rol ${rol}`);