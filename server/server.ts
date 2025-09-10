import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./auth.routes";
import { requireAuth } from "./auth.middleware";
import adminRoutes from "./admin.routes";
import userRoutes from "./user.routes";
import ownerRoutes from "./owner.routes";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);

// Placeholder for admin routes
app.use("/api/admin", adminRoutes);

// Placeholder for user routes
app.use("/api/user", userRoutes);

// Placeholder for owner routes
app.use("/api/owner", ownerRoutes);

// Example protected route
app.get("/api/protected", requireAuth, (req, res) => {
  res.json({ message: "You are authenticated!", user: (req as any).auth });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Server running at http://localhost:${PORT}`));
