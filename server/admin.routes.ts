import { Router } from "express";
import { PrismaClient } from "./generated/prisma";
import { z } from "zod";
import { hashPassword } from "./auth";
import { requireAuth } from "./auth.middleware";
import { requireRole } from "./role.middleware";

const prisma = new PrismaClient();
const router: import("express").Router = Router();

// Validation
const userSchema = z.object({
  name: z.string().min(20).max(60),
  email: z.string().email(),
  password: z.string().min(8).max(16)
    .regex(/[A-Z]/, "Must contain uppercase")
    .regex(/[^A-Za-z0-9]/, "Must contain special character"),
  address: z.string().max(400),
  role: z.enum(["ADMIN", "OWNER", "USER"]),
});

const storeSchema = z.object({
  name: z.string().min(3),
  email: z.string().email(),
  address: z.string().max(400),
  ownerId: z.number(),
});

// Middleware: admin only
router.use(requireAuth, requireRole("ADMIN"));

/** DASHBOARD STATS */
router.get("/dashboard", async (_req, res) => {
  const [totalUsers, totalStores, totalRatings] = await Promise.all([
    prisma.user.count(),
    prisma.store.count(),
    prisma.rating.count(),
  ]);
  res.json({ totalUsers, totalStores, totalRatings });
});

/** ADD USER */
router.post("/users", async (req, res) => {
  try {
    const body = userSchema.parse(req.body);

    const hashed = await hashPassword(body.password);

    const user = await prisma.user.create({
      data: { ...body, password: hashed },
    });

    res.json(user);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

/** LIST USERS (with filters) */
router.get("/users", async (req, res) => {
  const { name, email, address, role } = req.query;

  const where: any = {
    ...(name && { name: { contains: String(name), mode: "insensitive" } }),
    ...(email && { email: { contains: String(email), mode: "insensitive" } }),
    ...(address && { address: { contains: String(address), mode: "insensitive" } }),
    ...(role && { role: String(role).toUpperCase() }),
  };

  const users = await prisma.user.findMany({
    where,
    select: { id: true, name: true, email: true, address: true, role: true },
  });

  res.json(users);
});

/** VIEW USER DETAILS */
router.get("/users/:id", async (req, res) => {
  const id = Number(req.params.id);
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      stores: true,
      ratings: true,
    },
  });

  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user);
});

/** DELETE USER */
router.delete("/users/:id", async (req, res) => {
  const id = Number(req.params.id);
  try {
    await prisma.user.delete({ where: { id } });
    res.json({ message: "User deleted successfully" });
  } catch {
    res.status(404).json({ error: "User not found or already deleted" });
  }
});

/** ADD STORE */
router.post("/stores", async (req, res) => {
  try {
    const body = storeSchema.parse(req.body);

    const store = await prisma.store.create({
      data: {
        name: body.name,
        email: body.email,
        address: body.address,
        ownerId: body.ownerId,
      },
    });

    res.json(store);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

/** LIST STORES (with filters + avg rating) */
router.get("/stores", async (req, res) => {
  const { name, email, address } = req.query;

  const where: any = {
    ...(name && { name: { contains: String(name), mode: "insensitive" } }),
    ...(email && { email: { contains: String(email), mode: "insensitive" } }),
    ...(address && { address: { contains: String(address), mode: "insensitive" } }),
  };

  const stores = await prisma.store.findMany({
    where,
    include: {
      ratings: { select: { value: true } },
    },
  });

  const result = stores.map(s => ({
    id: s.id,
    name: s.name,
    email: s.email,
    address: s.address,
    averageRating: s.ratings && s.ratings.length
      ? (s.ratings.reduce((sum: number, r: { value: number }) => sum + r.value, 0) / s.ratings.length).toFixed(2)
      : "No Ratings",
  }));

  res.json(result);
});

/** VIEW STORE DETAILS */
router.get("/stores/:id", async (req, res) => {
  const id = Number(req.params.id);

  const store = await prisma.store.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      ratings: {
        include: {
          user: { select: { id: true, name: true, email: true, address: true } },
        },
      },
    },
  });

  if (!store) return res.status(404).json({ error: "Store not found" });

  const avgRating =
    store.ratings.length > 0
      ? store.ratings.reduce((sum, r) => sum + r.value, 0) / store.ratings.length
      : null;

  res.json({
    id: store.id,
    name: store.name,
    email: store.email,
    address: store.address,
    owner: store.owner,
    avgRating, // 🔹 frontend expects this field
    ratings: store.ratings.map((r) => ({
      id: r.id,           // 🔹 needed for React key
      score: r.value,     // 🔹 renamed to match frontend "score"
      user: r.user,
    })),
  });
});


/** DELETE STORE */
router.delete("/stores/:id", async (req, res) => {
  const id = Number(req.params.id);
  try {
    await prisma.store.delete({ where: { id } });
    res.json({ message: "Store deleted successfully" });
  } catch {
    res.status(404).json({ error: "Store not found or already deleted" });
  }
});

// GET /admin/stats
router.get("/stats", async (req, res) => {
  try {
    const users = await prisma.user.count();
    const stores = await prisma.store.count();
    const ratings = await prisma.rating.count();

    res.json({ users, stores, ratings });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

export default router;

