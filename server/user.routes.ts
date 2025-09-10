import { Router } from "express";
import { PrismaClient } from "./generated/prisma";
import { z } from "zod";
import { hashPassword } from "./auth";
import { requireAuth } from "./auth.middleware";
import { requireRole } from "./role.middleware";

const prisma = new PrismaClient();
const router: import("express").Router = Router();

// Middleware: only for logged-in USERs
router.use(requireAuth, requireRole("USER"));

/** ---------------------
 *  UPDATE PASSWORD
 * --------------------- */
router.put("/update-password", async (req, res) => {
  const { password } = req.body;
  const passwordSchema = z.string().min(8).max(16)
    .regex(/[A-Z]/, "Must contain uppercase")
    .regex(/[^A-Za-z0-9]/, "Must contain special character");

  try {
    const newPassword = passwordSchema.parse(password);
    const hashed = await hashPassword(newPassword);

    await prisma.user.update({
      where: { id: (req as any).auth.id },
      data: { password: hashed },
    });

    res.json({ message: "Password updated successfully" });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

/** ---------------------
 *  LIST STORES + SEARCH
 * --------------------- */
router.get("/stores", async (req, res) => {
  const { name, address } = req.query;
  const userId = (req as any).auth.id;

  const stores = await prisma.store.findMany({
    where: {
      ...(name !== undefined ? { name: { contains: String(name), mode: "insensitive" } } : {}),
      ...(address !== undefined ? { address: { contains: String(address), mode: "insensitive" } } : {}),
    },
    include: {
      ratings: {
        select: { userId: true, value: true },
      },
    },
  });

  type StoreWithRatings = typeof stores[number] & {
    ratings: { userId: number; value: number }[];
  };

  const result = stores.map((s: StoreWithRatings) => {
    const avg = s.ratings.length
      ? (s.ratings.reduce((sum: number, r: { value: number }) => sum + r.value, 0) / s.ratings.length).toFixed(2)
      : "No Ratings";

    const myRating = s.ratings.find((r: { userId: number }) => r.userId === userId)?.value ?? null;

    return {
      id: s.id,
      name: s.name,
      address: s.address,
      averageRating: avg,
      myRating,
    };
  });

  res.json(result);
});

/** ---------------------
 *  SUBMIT / UPDATE RATING
 * --------------------- */
const ratingSchema = z.object({
  storeId: z.number(),
  value: z.number().min(1).max(5),
});

router.post("/ratings", async (req, res) => {
  try {
    // Validate input
    const { storeId, value } = ratingSchema.parse(req.body);

    // Get user from auth middleware
    const userId = (req as any).auth?.id;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // Ensure store exists
    const store = await prisma.store.findUnique({ where: { id: storeId } });
    if (!store) {
      return res.status(404).json({ error: "Store not found" });
    }

    // Upsert rating (one rating per user per store)
    const rating = await prisma.rating.upsert({
      where: {
        userId_storeId: { userId, storeId },
      },
      update: { value },
      create: { userId, storeId, value },
      include: {
        user: { select: { id: true, name: true, email: true, address: true } },
      },
    });

    res.json({
      message: "Rating submitted successfully",
      rating,
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.issues });
    }
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;
