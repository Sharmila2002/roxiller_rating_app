import { Router } from "express";
import { PrismaClient } from "./generated/prisma";
import { z } from "zod";
import { generateToken, hashPassword, comparePassword } from "./auth";
  
const prisma = new PrismaClient();
const router = Router();

// Validation schemas
const signupSchema = z.object({
  name: z.string().min(20).max(60),
  email: z.string().email(),
  password: z.string().min(8).max(16)
    .regex(/[A-Z]/, "Must contain uppercase")
    .regex(/[^A-Za-z0-9]/, "Must contain special character"),
  address: z.string().max(400),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

// Signup (Normal User by default)
router.post("/signup", async (req, res) => {
  try {
    const body = signupSchema.parse(req.body);

    const existing = await prisma.user.findUnique({ where: { email: body.email } });
    if (existing) {
      return res.status(400).json({ error: "Email already registered" });
    }

    const hashed = await hashPassword(body.password);

    const user = await prisma.user.create({
      data: {
        name: body.name,
        email: body.email,
        password: hashed,
        address: body.address,
        role: "USER",
      },
    });

    return res.json({ message: "Signup successful", userId: user.id });
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const body = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { email: body.email } });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const valid = await comparePassword(body.password, user.password);
    if (!valid) return res.status(401).json({ error: "Invalid credentials" });

    const token = generateToken({ userId: user.id, role: user.role });

    return res.json({
      token,
      user: { id: user.id, name: user.name, role: user.role },
    });
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
});

// Change password (must be logged in)
router.post("/change-password", async (req, res) => {
  try {
    const { userId } = (req as any).auth; // set by middleware
    const { oldPassword, newPassword } = req.body;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ error: "User not found" });

    const valid = await comparePassword(oldPassword, user.password);
    if (!valid) return res.status(400).json({ error: "Old password incorrect" });

    const hashed = await hashPassword(newPassword);

    await prisma.user.update({
      where: { id: userId },
      data: { password: hashed },
    });

    return res.json({ message: "Password updated successfully" });
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
});

export default router;
