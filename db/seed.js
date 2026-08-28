import bcrypt from "bcryptjs";
import { db } from "./connection.js";

const ADMIN_EMAIL = "admin@example.com";
const ADMIN_PASSWORD = "password123";

// Dummy accounts so the list page has enough rows to actually show pagination.
const DUMMY_NAMES = [
    "Robert", "Downy", "Junior", "Maria clara", "Jet Lee",
    "Aaron", "Pat Riley", "Taylor Swaft", "Jordan Belfort", "Michael Kobe",
    "Lebron Jamison", "Mount Rushmoore", "Bella", "Bello", "Clark Kent",
];

const insertUser = db.prepare(
    "INSERT INTO users (name, email, password_hash, status, created_at) VALUES (?, ?, ?, ?, ?)"
);
const findByEmail = db.prepare("SELECT id FROM users WHERE email = ?");

const seedUser = (name, email, password, status) => {
    if (findByEmail.get(email)) {
        return false;
    }
    insertUser.run(name, email, bcrypt.hashSync(password, 10), status, new Date().toISOString());
    return true;
};

if (seedUser("Admin User", ADMIN_EMAIL, ADMIN_PASSWORD, "active")) {
    console.log(`Seeded admin: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
} else {
    console.log("Admin user already exists, skipping.");
}

let dummyCount = 0;
DUMMY_NAMES.forEach((name, index) => {
    const email = `${name.toLowerCase().replace(" ", ".")}@example.com`;
    const status = index === 3 ? "inactive" : "active"; // one inactive row, to test the login rejection
    if (seedUser(name, email, "password123", status)) {
        dummyCount += 1;
    }
});

console.log(`Seeded ${dummyCount} dummy user(s) (password123) for pagination/search testing.`);
