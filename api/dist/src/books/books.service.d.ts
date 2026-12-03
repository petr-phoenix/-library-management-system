import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
export interface FindAllBooksParams {
    genreId?: string;
    search?: string;
    page?: number;
    limit?: number;
}
export declare class BooksService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(params: FindAllBooksParams): Promise<{
        data: ({
            genre: {
                id: string;
                name: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            isbn: string;
            title: string;
            author: string;
            publishedYear: number;
            copiesAvailable: number;
            genreId: string;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: string): Promise<{
        genre: {
            id: string;
            name: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
        };
        reviews: ({
            user: {
                id: string;
                name: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            rating: number;
            comment: string | null;
            bookId: string;
            userId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        isbn: string;
        title: string;
        author: string;
        publishedYear: number;
        copiesAvailable: number;
        genreId: string;
    }>;
    create(createBookDto: CreateBookDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        isbn: string;
        title: string;
        author: string;
        publishedYear: number;
        copiesAvailable: number;
        genreId: string;
    }>;
    update(id: string, updateBookDto: UpdateBookDto): Promise<{
        genre: {
            id: string;
            name: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        isbn: string;
        title: string;
        author: string;
        publishedYear: number;
        copiesAvailable: number;
        genreId: string;
    }>;
    remove(id: string): Promise<void>;
    private handlePrismaError;
}
