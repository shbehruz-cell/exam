import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { successRes } from '../common/utils/success-res';
import { CreateWordDto } from './dto/create-word.dto';
import { UpdateWordDto } from './dto/update-word.dto';
import { QueryWordDto } from './dto/query-word.dto';

@Injectable()
export class WordsService {
  constructor(private readonly db: PrismaService) {}

  async create(dto: CreateWordDto) {
    const word = await this.db.$transaction(
      async (tx) => {
        const dictionary = await tx.dictionary.findUniqueOrThrow({
          where: { id: dto.dictionary_id },
        });
        const part = await tx.partOfSpeech.findUniqueOrThrow({
          where: { id: dto.part_of_speech_id },
        });
        if (dictionary.source_language_id !== part.language_id) {
          throw new BadRequestException('tili bir xil bolishi kerak');
        }
        const record = await tx.word.create({ data: dto });
        await tx.dictionary.update({
          where: { id: dictionary.id },
          data: { word_count: { increment: 1 } },
        });
        return record;
      },
      { isolationLevel: 'Serializable' },
    );
    return successRes(word, 'soz yaratildi');
  }

  async findAll(query: QueryWordDto) {
    const words = await this.db.word.findMany({
      where: {
        dictionary_id: query.dictionary_id,
        part_of_speech_id: query.part_of_speech_id,
      },
      orderBy: { id: 'asc' },
    });
    return successRes(words);
  }

  async findOne(id: number) {
    const word = await this.db.word.findUniqueOrThrow({ where: { id } });
    return successRes(word);
  }

  async update(id: number, dto: UpdateWordDto) {
    const word = await this.db.$transaction(
      async (tx) => {
        const current = await tx.word.findUniqueOrThrow({ where: { id } });
        const dictionary = await tx.dictionary.findUniqueOrThrow({
          where: { id: dto.dictionary_id ?? current.dictionary_id },
        });
        const part = await tx.partOfSpeech.findUniqueOrThrow({
          where: { id: dto.part_of_speech_id ?? current.part_of_speech_id },
        });
        if (dictionary.source_language_id !== part.language_id) {
          throw new BadRequestException('tili bir xil bolishi kerak');
        }
        const incompatiblePronunciation = await tx.pronunciation.findFirst({
          where: {
            word_id: id,
            category: { language_id: { not: dictionary.source_language_id } },
          },
        });
        if (incompatiblePronunciation) {
          throw new BadRequestException('tili bir xil bolishi kerak');
        }
        const record = await tx.word.update({ where: { id }, data: dto });
        if (current.dictionary_id !== dictionary.id) {
          await tx.dictionary.update({
            where: { id: current.dictionary_id },
            data: { word_count: { decrement: 1 } },
          });
          await tx.dictionary.update({
            where: { id: dictionary.id },
            data: { word_count: { increment: 1 } },
          });
        }
        return record;
      },
      { isolationLevel: 'Serializable' },
    );
    return successRes(word, 'soz yangilandi');
  }

  async remove(id: number) {
    await this.db.$transaction(
      async (tx) => {
        const word = await tx.word.delete({ where: { id } });
        await tx.dictionary.update({
          where: { id: word.dictionary_id },
          data: { word_count: { decrement: 1 } },
        });
      },
      { isolationLevel: 'Serializable' },
    );
    return successRes(null, 'soz ochirildi');
  }
}
