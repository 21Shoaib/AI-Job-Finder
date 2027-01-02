import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { UniqueConstraintError } from "sequelize";
import User from "../models/User.js";

function createToken(userId) {
    return jwt.sign(
        { sub: String(userId) },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );
}

export async function signup(req, res) {
    const { name, email, password } = req.body ?? {};

    if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({ message: "Name is required." });
    }
    if (typeof email !== "string" || !email.trim()) {
        return res.status(400).json({ message: "A valid email is required." });
    }
    if (typeof password !== "string" || password.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    try {
        const existingUser = await User.findOne({ where: { email: normalizedEmail } });
        if (existingUser) {
            return res.status(409).json({ message: "An account with this email already exists." });
        }

        const hashedPassword = await bcrypt.hash(password, 12);
        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
        });

        return res.status(201).json({
            message: "Account created successfully.",
            token: createToken(user.id),
            user: { id: user.id, name: user.name, email: user.email },
        });
    } catch (error) {
        if (error instanceof UniqueConstraintError) {
            return res.status(409).json({ message: "An account with this email already exists." });
        }
        console.error("Signup failed:", error.message);
        return res.status(500).json({ message: "Unable to create account right now." });
    }
}

export async function login(req, res) {
    const { email, password } = req.body ?? {};

    if (typeof email !== "string" || typeof password !== "string") {
        return res.status(400).json({ message: "Email and password are required." });
    }

    try {
        const user = await User.findOne({ where: { email: email.trim().toLowerCase() } });
        const passwordMatches = user && await bcrypt.compare(password, user.password);
        if (!passwordMatches) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        return res.json({
            message: "Login successful.",
            token: createToken(user.id),
            user: { id: user.id, name: user.name, email: user.email },
        });
    } catch (error) {
        console.error("Login failed:", error.message);
        return res.status(500).json({ message: "Unable to log in right now." });
    }
}

export async function getMe(req, res) {
    try {
        const user = await User.findByPk(req.userId, {
            attributes: ["id", "name", "email", "createdAt", "updatedAt"],
        });

        if (!user) {
            return res.status(404).json({ message: "User account not found." });
        }

        return res.json({ user });
    } catch (error) {
        console.error("Fetching current user failed:", error.message);
        return res.status(500).json({ message: "Unable to fetch user profile right now." });
    }
}
