import { Module } from '@nestjs/common';
import { WordListCategoriesService } from './word-list-categories.service';
import { WordListCategoriesController } from './word-list-categories.controller';

@Module({
  controllers: [WordListCategoriesController],
  providers: [WordListCategoriesService],
})
export class WordListCategoriesModule {}
