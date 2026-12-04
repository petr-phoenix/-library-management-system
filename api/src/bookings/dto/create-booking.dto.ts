import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
} from 'class-validator';

const TIME_24H_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;
const ISO_DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export class CreateBookingDto {
  @IsUUID('4', { message: 'spaceId must be a valid UUID v4.' })
  @IsNotEmpty({ message: 'spaceId is required.' })
  spaceId: string;

  @Matches(ISO_DATE_ONLY_REGEX, {
    message: 'date must be formatted as YYYY-MM-DD.',
  })
  @IsDateString({}, { message: 'date must be a valid calendar date.' })
  @IsNotEmpty({ message: 'date is required.' })
  date: string;

  @Matches(TIME_24H_REGEX, {
    message: 'startTime must be in 24-hour HH:mm format (e.g., 09:00).',
  })
  @IsNotEmpty({ message: 'startTime is required.' })
  startTime: string;

  @Matches(TIME_24H_REGEX, {
    message: 'endTime must be in 24-hour HH:mm format (e.g., 11:00).',
  })
  @IsNotEmpty({ message: 'endTime is required.' })
  endTime: string;

  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'Notes must not exceed 500 characters.' })
  notes?: string;
}