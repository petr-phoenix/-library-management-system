import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGenreDto } from './dto/create-genre.dto';
import { UpdateGenreDto } from './dto/update-genre.dto';

@Injectable()
export class GenresService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.genre.findMany({
      include: {
        _count: {
          select: { books: true },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const genre = await this.prisma.genre.findUnique({
      where: { id },
      include: {
        books: {
          orderBy: { title: 'asc' },
        },
      },
    });

    if (!genre) {
      throw new NotFoundException(`Genre with ID "${id}" not found.`);
    }

    return genre;
  }

  async create(createGenreDto: CreateGenreDto) {
    try {
      return await this.prisma.genre.create({
        data: {
          name: createGenreDto.name.trim(),
          description: createGenreDto.description?.trim(),
        },
      });
    } catch (error) {
      this.handlePrismaError(error, createGenreDto.name);
    }
  }

  async update(id: string, updateGenreDto: UpdateGenreDto) {
    try {
      return await this.prisma.genre.update({
        where: { id },
        data: {
          ...(updateGenreDto.name !== undefined && {
            name: updateGenreDto.name.trim(),
          }),
          ...(updateGenreDto.description !== undefined && {
            description: updateGenreDto.description.trim(),
          }),
        },
      });
    } catch (error) {
      this.handlePrismaError(error, updateGenreDto.name, id);
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.genre.delete({
        where: { id },
      });
    } catch (error) {
      this.handlePrismaError(error, undefined, id);
    }
  }

  private handlePrismaError(
    error: unknown,
    name?: string,
    genreId?: string,
  ): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      switch (error.code) {
        case 'P2002':
          throw new ConflictException(
            `A genre named "${name}" already exists.`,
          );
        case 'P2003':
          throw new ConflictException(
            `Cannot delete genre "${genreId}" while books are still assigned to it.`,
          );
        case 'P2025':
          throw new NotFoundException(
            `Genre with ID "${genreId}" not found.`,
          );
      }
    }
    throw error;
  }
}