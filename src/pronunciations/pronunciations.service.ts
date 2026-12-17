import { Injectable, BadRequestException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import { join } from 'path';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { successRes } from '../common/utils/success-res';
import { CreatePronunciationDto } from './dto/create-pronunciation.dto';
import { UpdatePronunciationDto } from './dto/update-pronunciation.dto';
import { QueryPronunciationDto } from './dto/query-pronunciation.dto';

export interface IAudioFile {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

const AUDIO_TYPES: Record<string, string> = {
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/wave': 'wav',
  'audio/ogg': 'ogg',
  'audio/webm': 'webm',
  'audio/mp4': 'm4a',
  'audio/x-m4a': 'm4a',
  'audio/aac': 'aac',
};

export const AUDIO_DIR = join(process.cwd(), 'uploads', 'audio');

@Injectable()
export class PronunciationsService {
  constructor(private readonly db: PrismaService) {}

  async uploadAudio(file: IAudioFile) {
    const extension = AUDIO_TYPES[file.mimetype];
    if (!extension)
      throw new BadRequestException(
        'faqat audio fayl yuklash mumkin (mp3, wav, ogg, webm, m4a, aac)',
      );
    const name = randomUUID() + '.' + extension;
    await mkdir(AUDIO_DIR, { recursive: true });
    await writeFile(join(AUDIO_DIR, name), file.buffer);
    return successRes(
      { url: '/uploads/audio/' + name, name: file.originalname },
      'audio yuklandi',
    );
  }

  async create(dto: CreatePronunciationDto) {
    const pronunciation = await this.db.$transaction(
      async (tx) => {
        const word = await tx.word.findUniqueOrThrow({
          where: { id: dto.word_id },
          include: { dictionary: true },
        });
        const category = await tx.pronunciationCategory.findUniqueOrThrow({
          where: { id: dto.category_id },
        });
        if (word.dictionary.source_language_id !== category.language_id)
          throw new BadRequestException('tili bir xil bolishi kerak');
        return tx.pronunciation.create({ data: dto });
      },
      { isolationLevel: 'Serializable' },
    );
    return successRes(pronunciation, 'talaffuz yaratildi');
  }

  async findAll(query: QueryPronunciationDto) {
    const pronunciations = await this.db.pronunciation.findMany({
      where: { word_id: query.word_id, category_id: query.category_id },
      orderBy: [
        { category: { position: 'asc' } },
        { category_id: 'asc' },
        { id: 'asc' },
      ],
    });
    return successRes(pronunciations);
  }

  async findOne(id: number) {
    const pronunciation = await this.db.pronunciation.findUniqueOrThrow({
      where: { id },
    });
    return successRes(pronunciation);
  }

  async update(id: number, dto: UpdatePronunciationDto) {
    const pronunciation = await this.db.$transaction(
      async (tx) => {
        const current = await tx.pronunciation.findUniqueOrThrow({
          where: { id },
        });
        const word = await tx.word.findUniqueOrThrow({
          where: { id: dto.word_id ?? current.word_id },
          include: { dictionary: true },
        });
        const category = await tx.pronunciationCategory.findUniqueOrThrow({
          where: { id: dto.category_id ?? current.category_id },
        });
        if (word.dictionary.source_language_id !== category.language_id)
          throw new BadRequestException('tili bir xil bolishi kerak');
        return tx.pronunciation.update({ where: { id }, data: dto });
      },
      { isolationLevel: 'Serializable' },
    );
    return successRes(pronunciation, 'talaffuz yangilandi');
  }

  async remove(id: number) {
    await this.db.pronunciation.delete({ where: { id } });
    return successRes(null, 'talaffuz ochirildi');
  }
}
