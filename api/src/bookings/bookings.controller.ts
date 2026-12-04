import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedUser, BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Req() req: { user: AuthenticatedUser },
    @Body() createBookingDto: CreateBookingDto,
  ) {
    return this.bookingsService.create(req.user.id, createBookingDto);
  }

  @Get()
  findAll(
    @Req() req: { user: AuthenticatedUser },
    @Query('spaceId', new ParseUUIDPipe({ version: '4', optional: true }))
    spaceId?: string,
    @Query('date') date?: string,
  ) {
    return this.bookingsService.findAll(req.user, { spaceId, date });
  }

  @Get(':id')
  findOne(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Req() req: { user: AuthenticatedUser },
  ) {
    return this.bookingsService.findOne(id, req.user);
  }

  @Patch(':id/cancel')
  cancel(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Req() req: { user: AuthenticatedUser },
  ) {
    return this.bookingsService.cancel(id, req.user);
  }
}