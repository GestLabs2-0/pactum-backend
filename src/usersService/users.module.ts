import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { MarketplaceClient } from "@/src/marketplacesService/entities/marketplaceClient.entity";
import { MarketplaceProvider } from "@/src/marketplacesService/entities/marketplaceProvider.entity";
import { UsersRepoService } from "@/src/usersService/adapters/drivens/usersRepo.service";
import { UsersController } from "@/src/usersService/adapters/drivers/users.controller";
import { compose } from "@/src/usersService/app/compositionRoot";
import { User } from "@/src/usersService/entities/user.entity";
import { FOR_MANAGING_USERS } from "@/src/usersService/tokens";

@Module({
  imports: [
    TypeOrmModule.forFeature([User, MarketplaceClient, MarketplaceProvider]),
  ],
  controllers: [UsersController],
  providers: [
    UsersRepoService,
    {
      provide: FOR_MANAGING_USERS,
      inject: [UsersRepoService],
      useFactory: (repo: UsersRepoService) => compose(repo),
    },
  ],
  exports: [TypeOrmModule],
})
export class UsersModule {}
