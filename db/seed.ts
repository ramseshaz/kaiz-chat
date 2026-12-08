// Datos de prueba (historia H10.3). Ejecuta: npm run seed
//
// Inserta datos base y 10.000 mensajes de prueba usando generate_series.
// El script es reproducible: limpia y reinicia identidades en cada ejecución.
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('Falta DATABASE_URL. Copia .env.example a .env.');
  process.exit(1);
}

const TOTAL_MESSAGES = 10_000;
const client = new pg.Client({ connectionString: url });
await client.connect();

try {
  await client.query('BEGIN');
  await client.query(
    'TRUNCATE messages, conversations, user_contacts, contacts, users RESTART IDENTITY CASCADE'
  );

  // Usuarios base
  await client.query(`
    INSERT INTO users (username, password_hash)
    SELECT 'user_' || g, 'hash_' || g
    FROM generate_series(1, 10) AS g
  `);

  // Contactos base
  await client.query(`
    INSERT INTO contacts (name)
    SELECT 'Contacto ' || g
    FROM generate_series(1, 10) AS g
  `);

  // Relación N:M entre usuarios y contactos
  await client.query(`
    INSERT INTO user_contacts (user_id, contact_id)
    SELECT u.id, c.id
    FROM users u
    CROSS JOIN contacts c
    WHERE ((u.id + c.id) % 2) = 0
  `);

  // Conversaciones entre usuarios
  await client.query(`
    INSERT INTO conversations (user_a_id, user_b_id)
    SELECT g, g + 1
    FROM generate_series(1, 9) AS g
  `);

  // 10.000 mensajes de prueba
  await client.query(
    `
    INSERT INTO messages (conversation_id, sender_id, body, queued_offline, created_at)
    SELECT
      ((n - 1) % 9) + 1,
      ((n - 1) % 10) + 1,
      'Mensaje de prueba #' || n,
      (n % 5) = 0,
      now() - (n || ' minutes')::interval
    FROM generate_series(1, $1::int) AS n
    `,
    [TOTAL_MESSAGES]
  );

  await client.query('COMMIT');
  console.log(
    `Listo: ${TOTAL_MESSAGES.toLocaleString('es-VE')} mensajes de prueba insertados.`
  );
} catch (error) {
  await client.query('ROLLBACK');
  console.error('No se pudieron cargar los datos:', (error as Error).message);
  process.exitCode = 1;
} finally {
  await client.end();
}