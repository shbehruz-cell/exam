import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { RolesModule } from './roles/roles.module';
import { PermissionsModule } from './permissions/permissions.module';
import { PrismaModule } from './config/database/prisma/prisma.module';
import { LanguagesModule } from './languages/languages.module';
import { PartsOfSpeechModule } from './parts-of-speech/parts-of-speech.module';
import { PropertyCategoriesModule } from './property-categories/property-categories.module';
import { PropertiesModule } from './properties/properties.module';
import { DictionariesModule } from './dictionaries/dictionaries.module';
import { WordsModule } from './words/words.module';
import { MeaningsModule } from './meanings/meanings.module';
import { ExamplesModule } from './examples/examples.module';

import { PronunciationCategoriesModule } from './pronunciation-categories/pronunciation-categories.module';
import { PronunciationsModule } from './pronunciations/pronunciations.module';
import { WordListCategoriesModule } from './word-list-categories/word-list-categories.module';
import { WordListsModule } from './word-lists/word-lists.module';
import { WordListItemsModule } from './word-list-items/word-list-items.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    RolesModule,
    PermissionsModule,
    LanguagesModule,
    PartsOfSpeechModule,
    PropertyCategoriesModule,
    PropertiesModule,
    DictionariesModule,
    WordsModule,
    MeaningsModule,
    ExamplesModule,
    PronunciationCategoriesModule,
    PronunciationsModule,
    WordListCategoriesModule,
    WordListsModule,
    WordListItemsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
