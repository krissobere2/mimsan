import "dotenv/config";
import express from "express";
import session from "express-session";
import path from "node:path";
import { fileURLToPath } from "node:url";
import authRoutes from "./routes/auth.js";
import usersRoutes from "./routes/users.js";
import fibonacciRoutes from "./routes/fibonacci.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));

app.use(
    session({
        secret: process.env.SESSION_SECRET || "dev-secret-change-me",
        resave: false,
        saveUninitialized: false,
        cookie: { httpOnly: true },
    })
);

app.get("/", (req, res) => {
    res.redirect(req.session.userId ? "/users" : "/login");
});

app.use("/", authRoutes);
app.use("/users", usersRoutes);
app.use("/fibonacci", fibonacciRoutes);

app.use((req, res) => {
    res.status(404).send("Page not found");
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});
