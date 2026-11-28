import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { AgreementsRepoService } from "@/src/agreementsService/adapters/drivens/agreementsRepo.service";
import { AgreementsController } from "@/src/agreementsService/adapters/drivers/agreements.controller";
import { compose } from "@/src/agreementsService/app/compositionRoot";
import { Agreement } from "@/src/agreementsService/entities/agreement.entity";
import { DateRangeAgreement } from "@/src/agreementsService/entities/dateRangeAgreement.entity";
import { FOR_MANAGING_AGREEMENTS } from "@/src/agreementsService/tokens";
import { User } from "@/src/usersService/entities/user.entity";

@Module({
  imports: [TypeOrmModule.forFeature([Agreement, DateRangeAgreement, User])],
  controllers: [AgreementsController],
  providers: [
    AgreementsRepoService,
    {
      provide: FOR_MANAGING_AGREEMENTS,
      inject: [AgreementsRepoService],
      useFactory: (repo: AgreementsRepoService) => compose(repo),
    },
  ],
  exports: [TypeOrmModule],
})
export class AgreementsModule {}
