import { User } from '@prisma/client';
import { faker } from '@faker-js/faker';
import * as argon from 'argon2';

export const generateUserSeed = () => {
  const seededUser: Omit<User, 'id' | 'createdAt' | 'updatedAt'> = {
    email: faker.internet.email(),
    name: faker.person.fullName(),
    password: faker.internet.password(),
    role: faker.helpers.arrayElement(['GUEST', 'OWNER']),
  };
  return seededUser;
};

export const getOwnerUser = async () =>
  ({
    name: 'Owner',
    email: 'owner@example.com',
    password: await argon.hash('ownerpass'),
    role: 'OWNER',
  }) as const;

