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
import type { ForManagingMarketplaces } from "@/src/marketplacesService/ports/drivers/ForManagingMarketplaces";
import { FOR_MANAGING_MARKETPLACES } from "@/src/marketplacesService/tokens";

@Controller("marketplaces")
export class MarketplacesController {
  constructor(
    @Inject(FOR_MANAGING_MARKETPLACES)
    private readonly marketplaces: ForManagingMarketplaces,
  ) {}

  @Get(":pda/roles/me")
  @UseGuards(JwtAuthGuard)
  async getMyRoles(
    @Param("pda", new ParseSolAddrPipe("Invalid marketplace PDA")) pda: string,
    @CurrentUser() authUser: AuthenticatedUser | undefined,
  ) {
    if (!authUser) {
      throw new UnauthorizedException("Authentication required");
    }

    const roles = await this.marketplaces.getMyRoles(pda, authUser.privyDid);
    return buildResponse(
      roles,
      "Marketplace roles retrieved successfully",
      true,
    );
  }
}
