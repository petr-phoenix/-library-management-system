import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus, Prisma, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, createDto: CreateBookingDto) {
    if (createDto.endTime <= createDto.startTime) {
      throw new BadRequestException(
        'endTime must be strictly later than startTime.',
      );
    }

    const todayDateString = new Date().toISOString().slice(0, 10);
    if (createDto.date < todayDateString) {
      throw new BadRequestException('Booking date cannot be in the past.');
    }

    const space = await this.prisma.space.findUnique({
      where: { id: createDto.spaceId },
      select: {
        id: true,
        name: true,
        isActive: true,
      },
    });

    if (!space) {
      throw new NotFoundException(
        `Space with ID "${createDto.spaceId}" not found.`,
      );
    }

    if (!space.isActive) {
      throw new BadRequestException(
        `Space "${space.name}" is currently unavailable for reservations.`,
      );
    }

    const bookingDate = this.toUtcDateOnly(createDto.date);

    // Overlap check: existing [startTime, endTime) overlaps requested [startTime, endTime)
    // iff existing.startTime < requested.endTime AND existing.endTime > requested.startTime.
    const conflictingBooking = await this.prisma.booking.findFirst({
      where: {
        spaceId: createDto.spaceId,
        date: bookingDate,
        status: {
          in: [BookingStatus.PENDING, BookingStatus.CONFIRMED],
        },
        AND: [
          { startTime: { lt: createDto.endTime } },
          { endTime: { gt: createDto.startTime } },
        ],
      },
      select: {
        id: true,
        startTime: true,
        endTime: true,
      },
    });

    if (conflictingBooking) {
      throw new ConflictException(
        `Space "${space.name}" is already booked on ${createDto.date} from ${conflictingBooking.startTime} to ${conflictingBooking.endTime}.`,
      );
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: createDto.spaceId,
        date: bookingDate,
        startTime: createDto.startTime,
        endTime: createDto.endTime,
        status: BookingStatus.CONFIRMED,
        notes: createDto.notes?.trim(),
      },
      include: {
        space: {
          select: {
            id: true,
            name: true,
            location: true,
            capacity: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async findAll(
    user: AuthenticatedUser,
    filters?: { spaceId?: string; date?: string },
  ) {
    const where: Prisma.BookingWhereInput = {
      ...(user.role !== Role.LIBRARIAN && { userId: user.id }),
      ...(filters?.spaceId && { spaceId: filters.spaceId }),
      ...(filters?.date && { date: this.toUtcDateOnly(filters.date) }),
    };

    return this.prisma.booking.findMany({
      where,
      include: {
        space: {
          select: {
            id: true,
            name: true,
            location: true,
            capacity: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });
  }

  async findOne(id: string, user: AuthenticatedUser) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        space: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!booking) {
      throw new NotFoundException(`Booking with ID "${id}" not found.`);
    }

    if (user.role !== Role.LIBRARIAN && booking.userId !== user.id) {
      throw new ForbiddenException(
        'You do not have permission to view this booking.',
      );
    }

    return booking;
  }

  async cancel(id: string, user: AuthenticatedUser) {
    const booking = await this.findOne(id, user);

    if (
      booking.status === BookingStatus.CANCELLED ||
      booking.status === BookingStatus.COMPLETED
    ) {
      throw new BadRequestException(
        `Cannot cancel a booking that is already ${booking.status}.`,
      );
    }

    return this.prisma.booking.update({
      where: { id },
      data: {
        status: BookingStatus.CANCELLED,
      },
      include: {
        space: {
          select: {
            id: true,
            name: true,
            location: true,
            capacity: true,
          },
        },
      },
    });
  }

  private toUtcDateOnly(dateString: string): Date {
    return new Date(`${dateString}T00:00:00.000Z`);
  }
}