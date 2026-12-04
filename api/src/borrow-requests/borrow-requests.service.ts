import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus, Prisma, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

const DEFAULT_LOAN_DAYS = 14;
const MS_PER_DAY = 1000 * 60 * 60 * 24;

@Injectable()
export class BorrowRequestsService {
  private readonly dailyFineRate =
    Number(process.env.DAILY_FINE_RATE) > 0
      ? Number(process.env.DAILY_FINE_RATE)
      : 1.0;

  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, createDto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: createDto.bookId },
      select: {
        id: true,
        title: true,
        copiesAvailable: true,
      },
    });

    if (!book) {
      throw new NotFoundException(
        `Book with ID "${createDto.bookId}" not found.`,
      );
    }

    if (book.copiesAvailable <= 0) {
      throw new BadRequestException(
        `No copies of "${book.title}" are currently available to borrow.`,
      );
    }

    const existingActiveRequest = await this.prisma.borrowRequest.findFirst({
      where: {
        userId,
        bookId: createDto.bookId,
        status: {
          in: [BorrowStatus.PENDING, BorrowStatus.APPROVED],
        },
      },
    });

    if (existingActiveRequest) {
      throw new ConflictException(
        `You already have an active (${existingActiveRequest.status}) borrow request for "${book.title}".`,
      );
    }

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: createDto.bookId,
        status: BorrowStatus.PENDING,
        notes: createDto.notes?.trim(),
      },
      include: {
        book: {
          select: {
            id: true,
            title: true,
            author: true,
            isbn: true,
            copiesAvailable: true,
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

  async findAll(user: AuthenticatedUser, status?: BorrowStatus) {
    const where: Prisma.BorrowRequestWhereInput = {
      ...(user.role !== Role.LIBRARIAN && { userId: user.id }),
      ...(status && { status }),
    };

    return this.prisma.borrowRequest.findMany({
      where,
      include: {
        book: {
          select: {
            id: true,
            title: true,
            author: true,
            isbn: true,
            copiesAvailable: true,
            totalCopies: true,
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
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, user: AuthenticatedUser) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
      include: {
        book: {
          select: {
            id: true,
            title: true,
            author: true,
            isbn: true,
            copiesAvailable: true,
            totalCopies: true,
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

    if (!request) {
      throw new NotFoundException(`Borrow request with ID "${id}" not found.`);
    }

    if (user.role !== Role.LIBRARIAN && request.userId !== user.id) {
      throw new ForbiddenException(
        'You do not have permission to view this borrow request.',
      );
    }

    return request;
  }

  async updateStatus(id: string, updateDto: UpdateBorrowRequestDto) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.borrowRequest.findUnique({
        where: { id },
        include: { book: true },
      });

      if (!existing) {
        throw new NotFoundException(
          `Borrow request with ID "${id}" not found.`,
        );
      }

      if (
        existing.status === BorrowStatus.RETURNED ||
        existing.status === BorrowStatus.REJECTED ||
        existing.status === BorrowStatus.CANCELLED
      ) {
        throw new BadRequestException(
          `Cannot update a borrow request that is already ${existing.status}.`,
        );
      }

      const nextStatus = updateDto.status;
      let approvedAt = existing.approvedAt;
      let dueDate = existing.dueDate;
      let returnedAt = existing.returnedAt;
      let fineAmount = existing.fineAmount;

      if (nextStatus === BorrowStatus.APPROVED) {
        if (existing.status !== BorrowStatus.PENDING) {
          throw new BadRequestException(
            `Only PENDING requests can be approved (current status: ${existing.status}).`,
          );
        }

        if (existing.book.copiesAvailable <= 0) {
          throw new BadRequestException(
            `Cannot approve request: no copies of "${existing.book.title}" remain in stock.`,
          );
        }

        approvedAt = new Date();
        dueDate = updateDto.dueDate
          ? new Date(updateDto.dueDate)
          : new Date(approvedAt.getTime() + DEFAULT_LOAN_DAYS * MS_PER_DAY);

        await tx.book.update({
          where: { id: existing.bookId },
          data: {
            copiesAvailable: { decrement: 1 },
          },
        });
      } else if (
        nextStatus === BorrowStatus.REJECTED ||
        nextStatus === BorrowStatus.CANCELLED
      ) {
        if (existing.status === BorrowStatus.APPROVED) {
          await tx.book.update({
            where: { id: existing.bookId },
            data: {
              copiesAvailable: Math.min(
                existing.book.totalCopies,
                existing.book.copiesAvailable + 1,
              ),
            },
          });
        }
      } else if (nextStatus === BorrowStatus.RETURNED) {
        if (existing.status !== BorrowStatus.APPROVED) {
          throw new BadRequestException(
            `Only APPROVED loans can be marked as RETURNED (current status: ${existing.status}).`,
          );
        }

        returnedAt = updateDto.returnedAt
          ? new Date(updateDto.returnedAt)
          : new Date();

        fineAmount = this.calculateLateFine(existing.dueDate, returnedAt);

        await tx.book.update({
          where: { id: existing.bookId },
          data: {
            copiesAvailable: Math.min(
              existing.book.totalCopies,
              existing.book.copiesAvailable + 1,
            ),
          },
        });
      }

      return tx.borrowRequest.update({
        where: { id },
        data: {
          status: nextStatus,
          approvedAt,
          dueDate,
          returnedAt,
          fineAmount,
          ...(updateDto.notes !== undefined && {
            notes: updateDto.notes.trim(),
          }),
        },
        include: {
          book: {
            select: {
              id: true,
              title: true,
              author: true,
              isbn: true,
              copiesAvailable: true,
              totalCopies: true,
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
    });
  }

  private calculateLateFine(dueDate: Date | null, returnedAt: Date): number {
    if (!dueDate || returnedAt <= dueDate) {
      return 0;
    }

    const overdueMs = returnedAt.getTime() - dueDate.getTime();
    const daysLate = Math.ceil(overdueMs / MS_PER_DAY);
    return Number((daysLate * this.dailyFineRate).toFixed(2));
  }
}