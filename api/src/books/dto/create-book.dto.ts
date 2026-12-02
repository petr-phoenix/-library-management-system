import {
  IsInt,
  IsISBN,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateBookDto {
  @IsString()
  @IsNotEmpty({ message: 'Title is required.' })
  @MaxLength(255)
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'Author is required.' })
  @MaxLength(255)
  author: string;

  @IsISBN(undefined, {
    message: 'ISBN must be a valid ISBN-10 or ISBN-13 string.',
  })
  @IsNotEmpty({ message: 'ISBN is required.' })
  isbn: string;

  @IsOptional()
  @IsInt()
  @Min(1000)
  @Max(2100)
  publishedYear?: number;

  @IsInt({ message: 'totalCopies must be an integer.' })
  @Min(1, { message: 'totalCopies must be at least 1.' })
  totalCopies: number;

  @IsUUID('4', { message: 'genreId must be a valid UUID v4.' })
  @IsNotEmpty({ message: 'genreId is required.' })
  genreId: string;
}