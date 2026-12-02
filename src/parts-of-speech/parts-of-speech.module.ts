import { Module } from '@nestjs/common';
import { PartsOfSpeechService } from './parts-of-speech.service';
import { PartsOfSpeechController } from './parts-of-speech.controller';

@Module({
  controllers: [PartsOfSpeechController],
  providers: [PartsOfSpeechService],
})
export class PartsOfSpeechModule {}
