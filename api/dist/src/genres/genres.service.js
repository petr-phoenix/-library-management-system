"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GenresService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
let GenresService = class GenresService {
    constructor(prisma) {
        this.prisma = prisma;
    }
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
    async findOne(id) {
        const genre = await this.prisma.genre.findUnique({
            where: { id },
            include: {
                books: {
                    orderBy: { title: 'asc' },
                },
            },
        });
        if (!genre) {
            throw new common_1.NotFoundException(`Genre with ID "${id}" not found.`);
        }
        return genre;
    }
    async create(createGenreDto) {
        try {
            return await this.prisma.genre.create({
                data: {
                    name: createGenreDto.name.trim(),
                    description: createGenreDto.description?.trim(),
                },
            });
        }
        catch (error) {
            this.handlePrismaError(error, createGenreDto.name);
        }
    }
    async update(id, updateGenreDto) {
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
        }
        catch (error) {
            this.handlePrismaError(error, updateGenreDto.name, id);
        }
    }
    async remove(id) {
        try {
            await this.prisma.genre.delete({
                where: { id },
            });
        }
        catch (error) {
            this.handlePrismaError(error, undefined, id);
        }
    }
    handlePrismaError(error, name, genreId) {
        if (error instanceof client_1.Prisma.PrismaClientKnownRequestError) {
            switch (error.code) {
                case 'P2002':
                    throw new common_1.ConflictException(`A genre named "${name}" already exists.`);
                case 'P2003':
                    throw new common_1.ConflictException(`Cannot delete genre "${genreId}" while books are still assigned to it.`);
                case 'P2025':
                    throw new common_1.NotFoundException(`Genre with ID "${genreId}" not found.`);
            }
        }
        throw error;
    }
};
exports.GenresService = GenresService;
exports.GenresService = GenresService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], GenresService);
//# sourceMappingURL=genres.service.js.map