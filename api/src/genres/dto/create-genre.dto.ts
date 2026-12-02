import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateGenreDto {
  @IsString()
  @IsNotEmpty({ message: 'Genre name is required.' })
  @MaxLength(100, { message: 'Genre name must not exceed 100 characters.' })
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'Description must not exceed 500 characters.' })
  description?: string;
}