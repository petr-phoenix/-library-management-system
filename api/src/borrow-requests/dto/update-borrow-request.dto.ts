import { BorrowStatus } from '@prisma/client';
import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class UpdateBorrowRequestDto {
  @IsEnum(BorrowStatus, {
    message: `status must be one of: ${Object.values(BorrowStatus).join(', ')}.`,
  })
  status: BorrowStatus;

  @IsOptional()
  @IsDateString({}, { message: 'dueDate must be a valid ISO 8601 date string.' })
  dueDate?: string;

  @IsOptional()
  @IsDateString(
    {},
    { message: 'returnedAt must be a valid ISO 8601 date string.' },
  )
  returnedAt?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'Notes must not exceed 500 characters.' })
  notes?: string;
}