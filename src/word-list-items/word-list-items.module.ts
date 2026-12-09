import { Module } from '@nestjs/common';
import { WordListItemsService } from './word-list-items.service';
import { WordListItemsController } from './word-list-items.controller';

@Module({
  controllers: [WordListItemsController],
  providers: [WordListItemsService],
})
export class WordListItemsModule {}
