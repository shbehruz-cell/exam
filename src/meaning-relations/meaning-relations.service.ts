import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { successRes } from '../common/utils/success-res';
import {
  CreateMeaningRelationDto,
  RelationType,
} from './dto/create-meaning-relation.dto';

const REVERSE_TYPES: Record<RelationType, RelationType> = {
  synonym: 'synonym',
  antonym: 'antonym',
  related: 'related',
  hyponym: 'hypernym',
  hypernym: 'hyponym',
};

@Injectable()
export class MeaningRelationsService {
  constructor(private readonly db: PrismaService) {}

  async thesaurus(wordId: number) {
    const word = await this.db.word.findUniqueOrThrow({
      where: { id: wordId },
      include: {
        part_of_speech: true,
        meanings: {
          orderBy: { position: 'asc' },
          include: {
            relations: {
              orderBy: { id: 'asc' },
              include: {
                related_word: {
                  include: {
                    part_of_speech: true,
                    meanings: {
                      orderBy: { position: 'asc' },
                      take: 1,
                      select: { short_value: true },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });
    return successRes({
      word: {
        id: word.id,
        value: word.value,
        dictionary_id: word.dictionary_id,
        part_of_speech: {
          id: word.part_of_speech.id,
          title: word.part_of_speech.title,
          short_title: word.part_of_speech.short_title,
        },
      },
      meanings: word.meanings.map((meaning) => ({
        id: meaning.id,
        short_value: meaning.short_value,
        value: meaning.value,
        cefr_level: meaning.cefr_level,
        position: meaning.position,
        relations: meaning.relations.map((relation) => ({
          id: relation.id,
          type: relation.type,
          word: {
            id: relation.related_word.id,
            value: relation.related_word.value,
            part_of_speech_short_title:
              relation.related_word.part_of_speech.short_title,
            short_value: relation.related_word.meanings[0]?.short_value ?? null,
          },
        })),
      })),
    });
  }

  async create(dto: CreateMeaningRelationDto) {
    const meaning = await this.db.meaning.findUniqueOrThrow({
      where: { id: dto.meaning_id },
      include: { word: true },
    });
    const relatedWord = await this.db.word.findUniqueOrThrow({
      where: { id: dto.related_word_id },
    });
    if (meaning.word_id === relatedWord.id) {
      throw new BadRequestException('soz oz-ozi bilan boglanmaydi');
    }
    if (meaning.word.dictionary_id !== relatedWord.dictionary_id) {
      throw new BadRequestException('sozlar bir lugatda bolishi kerak');
    }
    const relation = await this.db.$transaction(async (tx) => {
      const created = await tx.meaningRelation.create({
        data: {
          meaning_id: dto.meaning_id,
          related_word_id: dto.related_word_id,
          type: dto.type,
        },
      });
      const reverseMeaning = await tx.meaning.findFirst({
        where: { word_id: relatedWord.id },
        orderBy: { position: 'asc' },
      });
      if (reverseMeaning) {
        await tx.meaningRelation.createMany({
          data: [
            {
              meaning_id: reverseMeaning.id,
              related_word_id: meaning.word_id,
              type: REVERSE_TYPES[dto.type],
            },
          ],
          skipDuplicates: true,
        });
      }
      return created;
    });
    return successRes(relation, 'boglanish qoshildi');
  }

  async remove(id: number) {
    const relation = await this.db.meaningRelation.findUniqueOrThrow({
      where: { id },
      include: { meaning: true },
    });
    await this.db.$transaction(async (tx) => {
      await tx.meaningRelation.delete({ where: { id } });
      await tx.meaningRelation.deleteMany({
        where: {
          meaning: { word_id: relation.related_word_id },
          related_word_id: relation.meaning.word_id,
          type: REVERSE_TYPES[relation.type],
        },
      });
    });
    return successRes(null, 'boglanish ochirildi');
  }
}
