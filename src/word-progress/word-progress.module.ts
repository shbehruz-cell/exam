import { Module } from '@nestjs/common';
import { WordProgressService } from './word-progress.service';
import { WordProgressController } from './word-progress.controller';

@Module({
  controllers: [WordProgressController],
  providers: [WordProgressService],
})
export class WordProgressModule {}
