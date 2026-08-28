import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "../db/connection.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { getPagination } from "../lib/pagination.js";

const router = Router();

router.use(requireAuth);

const validateUser = ({ name, email, password, status }, { requirePassword }) => {
    const errors = {};

    if (!name || !name.trim()) {
        errors.name = "Name is required.";
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.email = "A valid email is required.";
    }

    if (requirePassword || password) {
        if (!password || password.length < 8) {
            errors.password = "Password must be at least 8 characters.";
        }
    }

    if (status !== "active" && status !== "inactive") {
        errors.status = "Status must be active or inactive.";
    }

    return errors;
};

router.get("/", (req, res) => {
    const search = (req.query.q || "").trim();
    const page = parseInt(req.query.page, 10) || 1;

    const whereClause = search ? "WHERE name LIKE ? OR email LIKE ?" : "";
    const params = search ? [`%${search}%`, `%${search}%`] : [];

    const { total } = db.prepare(`SELECT COUNT(*) AS total FROM users ${whereClause}`).get(...params);
    const pagination = getPagination(page, total);

    const users = db
        .prepare(`SELECT * FROM users ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`)
        .all(...params, pagination.pageSize, pagination.offset);

    res.render("users/list", { users, search, pagination });
});

router.get("/new", (req, res) => {
    res.render("users/form", { user: null, errors: {}, values: {} });
});

router.post("/new", (req, res) => {
    const { name, email, password, status } = req.body;
    const errors = validateUser({ name, email, password, status }, { requirePassword: true });

    if (Object.keys(errors).length > 0) {
        return res.render("users/form", { user: null, errors, values: req.body });
    }

    try {
        db.prepare(
            "INSERT INTO users (name, email, password_hash, status, created_at) VALUES (?, ?, ?, ?, ?)"
        ).run(name, email, bcrypt.hashSync(password, 10), status, new Date().toISOString());
        res.redirect("/users");
    } catch (err) {
        if (err.message.includes("UNIQUE constraint failed")) {
            errors.email = "This email is already registered.";
            return res.render("users/form", { user: null, errors, values: req.body });
        }
        throw err;
    }
});

router.get("/:id/edit", (req, res) => {
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
    if (!user) {
        return res.redirect("/users");
    }
    res.render("users/form", { user, errors: {}, values: user });
});

router.post("/:id/edit", (req, res) => {
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
    if (!user) {
        return res.redirect("/users");
    }

    const { name, email, password, status } = req.body;
    const errors = validateUser({ name, email, password, status }, { requirePassword: false });

    if (Object.keys(errors).length > 0) {
        return res.render("users/form", { user, errors, values: req.body });
    }

    try {
        const passwordHash = password ? bcrypt.hashSync(password, 10) : user.password_hash;
        db.prepare(
            "UPDATE users SET name = ?, email = ?, password_hash = ?, status = ? WHERE id = ?"
        ).run(name, email, passwordHash, status, user.id);
        res.redirect("/users");
    } catch (err) {
        if (err.message.includes("UNIQUE constraint failed")) {
            errors.email = "This email is already registered.";
            return res.render("users/form", { user, errors, values: req.body });
        }
        throw err;
    }
});

router.post("/:id/delete", (req, res) => {
    db.prepare("DELETE FROM users WHERE id = ?").run(req.params.id);
    res.redirect("/users");
});

export default router;
