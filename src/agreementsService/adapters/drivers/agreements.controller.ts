import {
  Controller,
  Get,
  Inject,
  Param,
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
import type { ForManagingAgreements } from "@/src/agreementsService/ports/drivers/ForManagingAgreements";
import { FOR_MANAGING_AGREEMENTS } from "@/src/agreementsService/tokens";

@Controller("agreements")
export class AgreementsController {
  constructor(
    @Inject(FOR_MANAGING_AGREEMENTS)
    private readonly agreements: ForManagingAgreements,
  ) {}

  @Get(":pda")
  @UseGuards(JwtAuthGuard)
  async getByPda(
    @Param("pda", new ParseSolAddrPipe("Invalid agreement PDA")) pda: string,
    @CurrentUser() authUser: AuthenticatedUser | undefined,
  ) {
    if (!authUser) {
      throw new UnauthorizedException("Authentication required");
    }

    const detail = await this.agreements.getDetailByPda(pda, authUser.privyDid);
    return buildResponse(detail, "Agreement retrieved successfully", true);
  }
}
