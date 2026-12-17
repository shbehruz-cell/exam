import { Module } from '@nestjs/common';
import { MeaningRelationsService } from './meaning-relations.service';
import { MeaningRelationsController } from './meaning-relations.controller';

@Module({
  controllers: [MeaningRelationsController],
  providers: [MeaningRelationsService],
})
export class MeaningRelationsModule {}
