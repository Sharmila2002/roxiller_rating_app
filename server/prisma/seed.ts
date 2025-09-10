import { PrismaClient } from "../generated/prisma";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  // Hash helper
  const hashPassword = async (password: string) => {
    return await bcrypt.hash(password, 10);
  };

  // Create Admin
  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      name: "System Administrator",
      email: "admin@example.com",
      password: await hashPassword("Admin@123"),
      address: "HQ Address",
      role: "ADMIN",
    },
  });

  // Create Store Owner
  const owner = await prisma.user.upsert({
    where: { email: "owner@example.com" },
    update: {},
    create: {
      name: "John StoreOwner",
      email: "owner@example.com",
      password: await hashPassword("Owner@123"),
      address: "Owner Address",
      role: "OWNER",
    },
  });

  // Create Store linked to owner
  const store = await prisma.store.upsert({
    where: { email: "store@example.com" },
    update: {},
    create: {
      name: "Best Electronics",
      email: "store@example.com",
      address: "123 Market Street",
      ownerId: owner.id,
    },
  });

  // Create some normal users
  const user1 = await prisma.user.upsert({
    where: { email: "user1@example.com" },
    update: {},
    create: {
      name: "Alice NormalUser",
      email: "user1@example.com",
      password: await hashPassword("User@123"),
      address: "Alice Address",
      role: "USER",
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: "user2@example.com" },
    update: {},
    create: {
      name: "Bob NormalUser",
      email: "user2@example.com",
      password: await hashPassword("User@123"),
      address: "Bob Address",
      role: "USER",
    },
  });

  // Create ratings for the store
  await prisma.rating.createMany({
    data: [
      { value: 5, userId: user1.id, storeId: store.id },
      { value: 4, userId: user2.id, storeId: store.id },
    ],
    skipDuplicates: true,
  });

  console.log("✅ Seed completed successfully");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
