import {
  Controller,
  Post,
  Body,
  UseGuards,
  Patch,
  Param,
  Get,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { RoomsService } from './rooms.service';
import { CreateRoomDto, UpdateRoomDto, RoomFiltersDto } from './dto/room.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../../decorators/public.decorator';

@ApiTags('Rooms')
@Controller('api/rooms')
export class RoomsController {
  constructor(private roomsService: RoomsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('OWNER')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Create a new room (Owner only)' })
  async createRoom(@CurrentUser() user: any, @Body() dto: CreateRoomDto) {
    return this.roomsService.createRoom(user.id, dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('OWNER')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Update a room (Owner only)' })
  async updateRoom(@CurrentUser() user: any, @Param('id') id: string, @Body() dto: UpdateRoomDto) {
    return this.roomsService.updateRoom(user.id, id, dto);
  }

  @Get()
  @Public()
  @ApiOperation({ summary: 'List available rooms (public)' })
  async listRooms(@Query() filters: RoomFiltersDto) {
    return this.roomsService.getAvailableRooms(filters);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get room by id (public)' })
  async getRoom(@Param('id') id: string) {
    return this.roomsService.getRoomById(id);
  }
}


