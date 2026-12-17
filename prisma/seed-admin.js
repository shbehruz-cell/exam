// Lokal bazaga ADMIN rolidagi foydalanuvchini qo'shadi (bor bo'lsa, parolini yangilaydi).
// Ishga tushirish (PowerShell):
//   $env:ADMIN_PASSWORD = "parolingiz"; node prisma/seed-admin.js
// Ixtiyoriy: $env:ADMIN_USERNAME = "superadmin" (standart qiymati shu)
require("dotenv/config")
const {Client} = require("pg")
const bcrypt = require("bcrypt")

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "superadmin"
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD

async function main() {
  if (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < 6) {
    throw new Error("ADMIN_PASSWORD kamida 6 belgidan iborat bo'lishi kerak")
  }

  const client = new Client({connectionString: process.env.DATABASE_URL})
  await client.connect()
  try {
    await client.query("BEGIN")
    const role = await client.query("SELECT id FROM roles WHERE title = 'ADMIN'")
    if (role.rows.length === 0) {
      throw new Error("ADMIN roli topilmadi")
    }

    const password = await bcrypt.hash(ADMIN_PASSWORD, 12)
    const user = await client.query(
      `INSERT INTO users (username, first_name, last_name, gender, birth_date, password, phone_number)
       VALUES ($1, 'Super', 'Admin', 'male', '2000-01-01', $2, '+998000000000')
       ON CONFLICT (username) DO UPDATE SET password = EXCLUDED.password
       RETURNING id`,
      [ADMIN_USERNAME, password],
    )
    await client.query(
      "INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [user.rows[0].id, role.rows[0].id],
    )
    await client.query("COMMIT")
    console.log("Admin tayyor: " + ADMIN_USERNAME + " (id " + user.rows[0].id + ")")
  } catch (e) {
    await client.query("ROLLBACK")
    throw e
  } finally {
    await client.end()
  }
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
