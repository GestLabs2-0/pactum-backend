import {
  Body,
  Controller,
  HttpCode,
  Inject,
  Param,
  Post,
  UnauthorizedException,
  UseGuards,
} from "@nestjs/common";

import { CurrentUser } from "@/shared/auth/currentUser.decorator";
import {
  type AuthenticatedUser,
  JwtAuthGuard,
} from "@/shared/auth/jwtAuth.guard";
import { ParseSolAddrPipe } from "@/shared/pipes/parseSolAddr.pipe";
import { buildResponse } from "@/shared/utils/buildResponse";
import type { SubmitDeliverableDto } from "@/src/agreementsService/app/schemas/agreement.schemas";
import type { ForManagingAgreements } from "@/src/agreementsService/ports/drivers/ForManagingAgreements";
import { FOR_MANAGING_AGREEMENTS } from "@/src/agreementsService/tokens";

@Controller("agreements")
export class AgreementsController {
  constructor(
    @Inject(FOR_MANAGING_AGREEMENTS)
    private readonly agreements: ForManagingAgreements,
  ) {}

  @Post(":pda/deliverable")
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  async submitDeliverable(
    @Param("pda", new ParseSolAddrPipe("Invalid agreement PDA")) pda: string,
    @CurrentUser() authUser: AuthenticatedUser | undefined,
    @Body() body: SubmitDeliverableDto,
  ) {
    if (!authUser) {
      throw new UnauthorizedException("Authentication required");
    }

    const result = await this.agreements.submitDeliverable(
      pda,
      authUser.privyDid,
      body,
    );
    return buildResponse(result, "Deliverable registered successfully", true);
  }
}
