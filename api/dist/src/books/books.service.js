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
exports.BooksService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
let BooksService = class BooksService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(params) {
        const page = Math.max(1, params.page ?? 1);
        const limit = Math.min(100, Math.max(1, params.limit ?? 10));
        const skip = (page - 1) * limit;
        const trimmedSearch = params.search?.trim();
        const where = {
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
    async findOne(id) {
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
            throw new common_1.NotFoundException(`Book with ID "${id}" not found.`);
        }
        return book;
    }
    async create(createBookDto) {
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
        }
        catch (error) {
            this.handlePrismaError(error, createBookDto.isbn, createBookDto.genreId);
        }
    }
    async update(id, updateBookDto) {
        const existingBook = await this.findOne(id);
        let copiesAvailableUpdate;
        if (updateBookDto.totalCopies !== undefined) {
            const checkedOutCount = existingBook.totalCopies - existingBook.copiesAvailable;
            if (updateBookDto.totalCopies < checkedOutCount) {
                throw new common_1.BadRequestException(`Cannot reduce totalCopies to ${updateBookDto.totalCopies}; ${checkedOutCount} copies are currently checked out.`);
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
        }
        catch (error) {
            this.handlePrismaError(error, updateBookDto.isbn, updateBookDto.genreId, id);
        }
    }
    async remove(id) {
        try {
            await this.prisma.book.delete({
                where: { id },
            });
        }
        catch (error) {
            this.handlePrismaError(error, undefined, undefined, id);
        }
    }
    handlePrismaError(error, isbn, genreId, bookId) {
        if (error instanceof client_1.Prisma.PrismaClientKnownRequestError) {
            switch (error.code) {
                case 'P2002':
                    throw new common_1.ConflictException(`A book with ISBN "${isbn}" already exists in the catalog.`);
                case 'P2003':
                    throw new common_1.NotFoundException(`Genre with ID "${genreId}" does not exist.`);
                case 'P2025':
                    throw new common_1.NotFoundException(`Book with ID "${bookId}" not found.`);
            }
        }
        throw error;
    }
};
exports.BooksService = BooksService;
exports.BooksService = BooksService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BooksService);
//# sourceMappingURL=books.service.js.map