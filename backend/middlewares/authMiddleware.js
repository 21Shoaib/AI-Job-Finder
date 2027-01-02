import jwt from "jsonwebtoken";

export default function authenticate(req, res, next) {
    const authorization = req.headers.authorization;
    const [scheme, token] = authorization?.split(" ") ?? [];

    if (scheme !== "Bearer" || !token) {
        return res.status(401).json({ message: "Authentication token is required." });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        if (typeof payload === "string" || !payload.sub) {
            return res.status(401).json({ message: "Invalid authentication token." });
        }

        req.userId = payload.sub;
        return next();
    } catch {
        return res.status(401).json({ message: "Invalid or expired authentication token." });
    }
}
