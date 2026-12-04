import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateBorrowRequestDto {
  @IsUUID('4', { message: 'bookId must be a valid UUID v4.' })
  @IsNotEmpty({ message: 'bookId is required.' })
  bookId: string;

  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'Notes must not exceed 500 characters.' })
  notes?: string;
}