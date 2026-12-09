import { Injectable } from '@nestjs/common';
import { PrismaService } from '../config/database/prisma/prisma.service';
import { successRes } from '../common/utils/success-res';
import { CreateWordListItemDto } from './dto/create-word-list-item.dto';

@Injectable()
export class WordListItemsService {
  constructor(private readonly db: PrismaService) {}

  async create(userId: number, listId: number, dto: CreateWordListItemDto) {
    await this.db.wordList.findFirstOrThrow({
      where: { id: listId, user_id: userId },
    });
    await this.db.word.findUniqueOrThrow({ where: { id: dto.word_id } });
    const item = await this.db.wordListItem.create({
      data: { list_id: listId, word_id: dto.word_id },
    });
    return successRes(item, 'soz royxatga qoshildi');
  }

  async findAll(userId: number, listId: number) {
    await this.db.wordList.findFirstOrThrow({
      where: { id: listId, user_id: userId },
    });
    const items = await this.db.wordListItem.findMany({
      where: { list_id: listId },
      include: {
        word: {
          include: {
            part_of_speech: true,
            meanings: { orderBy: { position: 'asc' }, take: 1 },
          },
        },
      },
      orderBy: { created_at: 'desc' },
    });
    return successRes(items);
  }

  async remove(userId: number, listId: number, wordId: number) {
    await this.db.wordList.findFirstOrThrow({
      where: { id: listId, user_id: userId },
    });
    await this.db.wordListItem.delete({
      where: { list_id_word_id: { list_id: listId, word_id: wordId } },
    });
    return successRes(null, 'soz royxatdan ochirildi');
  }
}
