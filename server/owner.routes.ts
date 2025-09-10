import { Router } from "express";
import { PrismaClient } from "./generated/prisma";
import { z } from "zod";
import { hashPassword } from "./auth";
import { requireAuth } from "./auth.middleware";
import { requireRole } from "./role.middleware";

const prisma = new PrismaClient();
const router: import("express").Router = Router();

// Middleware: must be authenticated OWNER
router.use(requireAuth, requireRole("OWNER"));

/** ---------------------
 *  UPDATE PASSWORD
 * --------------------- */
router.put("/update-password", async (req, res) => {
  const passwordSchema = z.string()
    .min(8, "Password must be at least 8 characters")
    .max(16, "Password must not exceed 16 characters")
    .regex(/[A-Z]/, "Password must contain an uppercase letter")
    .regex(/[^A-Za-z0-9]/, "Password must contain a special character");

  try {
    const { password } = req.body;
    const newPassword = passwordSchema.parse(password);

    const hashed = await hashPassword(newPassword);

    await prisma.user.update({
      where: { id: (req as any).auth.id },
      data: { password: hashed },
    });

    res.json({ message: "Password updated successfully" });
  } catch (err: any) {
    res.status(400).json({ error: err.errors?.[0]?.message || err.message });
  }
});

/** ---------------------
 *  DASHBOARD: My Stores + Ratings
 * --------------------- */
router.get("/dashboard", async (req, res) => {
  try {
    const ownerId = (req as any).auth.id;

    const stores = await prisma.store.findMany({
      where: { ownerId },
      include: {
        ratings: {
          include: {
            user: { select: { id: true, name: true, email: true, address: true } },
          },
        },
      },
    });

    const result = stores.map((store) => {
      const avg =
        store.ratings.length > 0
          ? (
              store.ratings.reduce((sum, r) => sum + r.value, 0) /
              store.ratings.length
            ).toFixed(2)
          : "No Ratings";

      return {
        id: store.id,
        name: store.name,
        address: store.address,
        averageRating: avg,
        ratings: store.ratings.map((r) => ({
          value: r.value,
          user: r.user,
        })),
      };
    });

    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to fetch dashboard data" });
  }
});

export default router;
