import { PartialType } from '@nestjs/swagger';
import { CreatePartsOfSpeechDto } from './create-parts-of-speech.dto';

export class UpdatePartsOfSpeechDto extends PartialType(
  CreatePartsOfSpeechDto,
  { skipNullProperties: false },
) {}
