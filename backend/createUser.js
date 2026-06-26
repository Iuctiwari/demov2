const bcrypt = require("bcryptjs");
const mysql = require("mysql2/promise");
require("dotenv").config();

async function createUser() {
  try {
    const db = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      port: process.env.DB_PORT || 3306,
    });

    const email = "admin@polyester.com";
    const plainPassword = "1234";
    const hashed = await bcrypt.hash(plainPassword, 10);

    const [existingUsers] = await db.execute(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    if (existingUsers.length > 0) {
      await db.execute(
        "UPDATE users SET name = ?, password = ?, is_active = 1 WHERE email = ?",
        ["Admin", hashed, email]
      );
      console.log("Admin user updated successfully");
    } else {
      await db.execute(
        "INSERT INTO users (name, email, password, is_active) VALUES (?, ?, ?, ?)",
        ["Admin", email, hashed, 1]
      );
      console.log("Admin user created successfully");
    }

    console.log(`Login email: ${email}`);
    console.log(`Login password: ${plainPassword}`);
    await db.end();
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

createUser();
