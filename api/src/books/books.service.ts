import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

export interface FindAllBooksParams {
  genreId?: string;
  search?: string;
  page?: number;
  limit?: number;
}

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(params: FindAllBooksParams) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 10));
    const skip = (page - 1) * limit;
    const trimmedSearch = params.search?.trim();

    const where: Prisma.BookWhereInput = {
      ...(params.genreId && { genreId: params.genreId }),
      ...(trimmedSearch && {
        OR: [
          { title: { contains: trimmedSearch, mode: 'insensitive' } },
          { author: { contains: trimmedSearch, mode: 'insensitive' } },
          { isbn: { contains: trimmedSearch, mode: 'insensitive' } },
        ],
      }),
    };

    const [books, total] = await this.prisma.$transaction([
      this.prisma.book.findMany({
        where,
        skip,
        take: limit,
        include: {
          genre: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.book.count({ where }),
    ]);

    return {
      data: books,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: {
        genre: true,
        reviews: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID "${id}" not found.`);
    }

    return book;
  }

  async create(createBookDto: CreateBookDto) {
    try {
      return await this.prisma.book.create({
        data: {
          ...createBookDto,
          copiesAvailable: createBookDto.totalCopies,
        },
        include: {
          genre: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });
    } catch (error) {
      this.handlePrismaError(error, createBookDto.isbn, createBookDto.genreId);
    }
  }

  async update(id: string, updateBookDto: UpdateBookDto) {
    const existingBook = await this.findOne(id);

    let copiesAvailableUpdate: number | undefined;
    if (updateBookDto.totalCopies !== undefined) {
      const checkedOutCount =
        existingBook.totalCopies - existingBook.copiesAvailable;

      if (updateBookDto.totalCopies < checkedOutCount) {
        throw new BadRequestException(
          `Cannot reduce totalCopies to ${updateBookDto.totalCopies}; ${checkedOutCount} copies are currently checked out.`,
        );
      }

      copiesAvailableUpdate = updateBookDto.totalCopies - checkedOutCount;
    }

    try {
      return await this.prisma.book.update({
        where: { id },
        data: {
          ...updateBookDto,
          ...(copiesAvailableUpdate !== undefined && {
            copiesAvailable: copiesAvailableUpdate,
          }),
        },
        include: {
          genre: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });
    } catch (error) {
      this.handlePrismaError(
        error,
        updateBookDto.isbn,
        updateBookDto.genreId,
        id,
      );
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.book.delete({
        where: { id },
      });
    } catch (error) {
      this.handlePrismaError(error, undefined, undefined, id);
    }
  }

  private handlePrismaError(
    error: unknown,
    isbn?: string,
    genreId?: string,
    bookId?: string,
  ): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      switch (error.code) {
        case 'P2002':
          throw new ConflictException(
            `A book with ISBN "${isbn}" already exists in the catalog.`,
          );
        case 'P2003':
          throw new NotFoundException(
            `Genre with ID "${genreId}" does not exist.`,
          );
        case 'P2025':
          throw new NotFoundException(
            `Book with ID "${bookId}" not found.`,
          );
      }
    }
    throw error;
  }
}