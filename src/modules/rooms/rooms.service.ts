import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRoomDto, UpdateRoomDto, RoomFiltersDto } from './dto/room.dto';

@Injectable()
export class RoomsService {
  constructor(private prisma: PrismaService) {}

  async createRoom(ownerId: string, dto: CreateRoomDto) {
    const room = await this.prisma.room.create({
      data: {
        name: dto.name,
        description: dto.description,
        price: dto.price,
        capacity: dto.capacity,
        status: dto.status || 'AVAILABLE',
        ownerId,
      },
    });

    return { message: 'Room created successfully', room };
  }

  async updateRoom(ownerId: string, roomId: string, dto: UpdateRoomDto) {
    const room = await this.prisma.room.findUnique({ where: { id: roomId } });

    if (!room) {
      throw new NotFoundException('Room not found');
    }

    if (room.ownerId !== ownerId) {
      throw new ForbiddenException('You can only update your own rooms');
    }

    const updated = await this.prisma.room.update({
      where: { id: roomId },
      data: {
        ...dto,
      },
    });

    return { message: 'Room updated successfully', room: updated };
  }

  async getRoomById(id: string) {
    const room = await this.prisma.room.findUnique({
      where: { id },
      include: { owner: { select: { id: true, name: true, email: true } } },
    });

    if (!room) throw new NotFoundException('Room not found');

    return { room };
  }

  async getAvailableRooms(filters: RoomFiltersDto) {
    const where: any = {};

    if (filters.status) where.status = filters.status;
    if (filters.capacity) where.capacity = { gte: filters.capacity };
    if (filters.minPrice || filters.maxPrice) {
      where.price = {};
      if (filters.minPrice) where.price.gte = filters.minPrice;
      if (filters.maxPrice) where.price.lte = filters.maxPrice;
    }

    // Date availability
    if (filters.checkIn && filters.checkOut) {
      const checkInDate = new Date(filters.checkIn);
      const checkOutDate = new Date(filters.checkOut);

      if (checkInDate >= checkOutDate) {
        throw new BadRequestException('Check-out date must be after check-in date');
      }

      where.bookings = {
        none: {
          AND: [
            { status: { in: ['PENDING', 'CONFIRMED'] } },
            {
              OR: [
                { AND: [{ checkIn: { lte: checkInDate } }, { checkOut: { gt: checkInDate } }] },
                { AND: [{ checkIn: { lt: checkOutDate } }, { checkOut: { gte: checkOutDate } }] },
                { AND: [{ checkIn: { gte: checkInDate } }, { checkOut: { lte: checkOutDate } }] },
              ],
            },
          ],
        },
      };
    }

    const page = filters.page && filters.page > 0 ? filters.page : 1;
    const limit = filters.limit && filters.limit > 0 ? filters.limit : 20;

    const rooms = await this.prisma.room.findMany({
      where,
      include: { owner: { select: { id: true, name: true, email: true } } },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { price: 'asc' },
    });

    const count = await this.prisma.room.count({ where });

    return { count, rooms };
  }
}


