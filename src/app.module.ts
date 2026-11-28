import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { APP_FILTER, APP_PIPE } from "@nestjs/core";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ZodValidationPipe } from "nestjs-zod";

import { AuthModule } from "@/shared/auth/auth.module";
import { CacheModule } from "@/shared/cache/cache.module";
import { buildTypeOrmOptionsFromConfig } from "@/shared/database/databaseOptions";
import { HttpExceptionFilter } from "@/shared/filters/httpExceptionFilter";
import { SolanaModule } from "@/shared/solana/solana.module";
import { AgreementsModule } from "@/src/agreementsService/agreements.module";
import { ChatModule } from "@/src/chatService/chat.module";
import { DisputesModule } from "@/src/disputesService/disputes.module";
import { HealthModule } from "@/src/health/health.module";
import { IndexerModule } from "@/src/indexerService/indexer.module";
import { MarketplacesModule } from "@/src/marketplacesService/marketplaces.module";
import { OffersModule } from "@/src/offersService/offers.module";
import { ReviewsModule } from "@/src/reviewsService/reviews.module";
import { UsersModule } from "@/src/usersService/users.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        buildTypeOrmOptionsFromConfig(config),
    }),
    AuthModule,
    CacheModule,
    SolanaModule,
    HealthModule,
    UsersModule,
    MarketplacesModule,
    OffersModule,
    AgreementsModule,
    ReviewsModule,
    IndexerModule,
    DisputesModule,
    ChatModule,
  ],
  providers: [
    { provide: APP_PIPE, useClass: ZodValidationPipe },
    { provide: APP_FILTER, useClass: HttpExceptionFilter },
  ],
})
export class AppModule {}
