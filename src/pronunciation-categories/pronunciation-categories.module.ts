import { Module } from '@nestjs/common';
import { PronunciationCategoriesService } from './pronunciation-categories.service';
import { PronunciationCategoriesController } from './pronunciation-categories.controller';

@Module({
  controllers: [PronunciationCategoriesController],
  providers: [PronunciationCategoriesService],
})
export class PronunciationCategoriesModule {}
