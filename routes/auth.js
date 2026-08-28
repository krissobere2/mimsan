import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "../db/connection.js";

const router = Router();

router.get("/login", (req, res) => {
    res.render("login", { error: null });
});

router.post("/login", (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    const passwordMatches = user ? bcrypt.compareSync(password, user.password_hash) : false;

    // Same generic message whether the email doesn't exist, the password is
    // wrong, or the account is inactive - none of that should be visible from outside.
    if (!user || !passwordMatches || user.status !== "active") {
        return res.render("login", { error: "Invalid email or password." });
    }

    req.session.userId = user.id;
    res.redirect("/users");
});

router.post("/logout", (req, res) => {
    req.session.destroy(() => {
        res.redirect("/login");
    });
});

export default router;
