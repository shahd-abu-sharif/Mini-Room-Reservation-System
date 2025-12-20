// prisma client instance
// function main // delete all records from all tables and reseed with some data
import { PrismaClient } from '@prisma/client';
import { generateRoomSeed } from './product.seeds.js';
import { getOwnerUser } from './user.seeds.js';
import * as argon from 'argon2';

const prisma = new PrismaClient();

async function main() {
  await prisma.booking.deleteMany();
  await prisma.room.deleteMany();
  await prisma.user.deleteMany();

  // create an owner and a guest
  const owner = await prisma.user.create({
    data: {
      name: 'Owner',
      email: 'owner@example.com',
      password: await argon.hash('ownerpass'),
      role: 'OWNER',
    },
  });

  const guest = await prisma.user.create({
    data: {
      name: 'Guest',
      email: 'guest@example.com',
      password: await argon.hash('guestpass'),
      role: 'GUEST',
    },
  });

  // create 5 sample rooms for the owner
  const rooms = Array.from({ length: 5 }).map(() => generateRoomSeed(owner.id));
  await prisma.room.createMany({ data: rooms });

  console.log('Seed complete');
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});

