import { PrismaService } from '../config/database/prisma/prisma.service';
import { Test, TestingModule } from '@nestjs/testing';
import { PartsOfSpeechController } from './parts-of-speech.controller';
import { PartsOfSpeechService } from './parts-of-speech.service';

describe('PartsOfSpeechController', () => {
  let controller: PartsOfSpeechController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PartsOfSpeechController],
      providers: [
        PartsOfSpeechService,
        { provide: PrismaService, useValue: {} },
      ],
    }).compile();

    controller = module.get<PartsOfSpeechController>(PartsOfSpeechController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
