import { Room } from '@prisma/client';
import { faker } from '@faker-js/faker';

export const generateRoomSeed = (ownerId: string) => {
  const seededRoom: Omit<Room, 'id' | 'createdAt' | 'updatedAt'> = {
    name: faker.location.street(),
    description: faker.lorem.sentences(2),
    price: faker.number.float({ min: 20, max: 300 }),
    capacity: faker.number.int({ min: 1, max: 6 }),
    status: 'AVAILABLE',
    ownerId,
  };
  return seededRoom;
};

