import {
  IsInt,
  IsISBN,
  IsNotEmpty,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateBookDto {
  @IsString()
  @IsNotEmpty({ message: 'Title is required.' })
  @MaxLength(255, { message: 'Title must not exceed 255 characters.' })
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'Author is required.' })
  @MaxLength(255, { message: 'Author must not exceed 255 characters.' })
  author: string;

  @IsISBN(undefined, {
    message: 'ISBN must be a valid ISBN-10 or ISBN-13 string.',
  })
  @IsNotEmpty({ message: 'ISBN is required.' })
  isbn: string;

  @IsInt({ message: 'totalCopies must be an integer.' })
  @Min(1, { message: 'totalCopies must be at least 1.' })
  totalCopies: number;

  @IsUUID('4', { message: 'genreId must be a valid UUID v4.' })
  @IsNotEmpty({ message: 'genreId is required.' })
  genreId: string;
}