import { PrismaService } from '../config/database/prisma/prisma.service';
import { Test, TestingModule } from '@nestjs/testing';
import { PartsOfSpeechService } from './parts-of-speech.service';

describe('PartsOfSpeechService', () => {
  let service: PartsOfSpeechService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PartsOfSpeechService,
        { provide: PrismaService, useValue: {} },
      ],
    }).compile();

    service = module.get<PartsOfSpeechService>(PartsOfSpeechService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
