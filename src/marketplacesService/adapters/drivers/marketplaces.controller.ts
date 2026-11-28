import { Controller, Get, Inject, Param } from "@nestjs/common";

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

  @Get(":pda")
  async getByPda(
    @Param("pda", new ParseSolAddrPipe("Invalid marketplace PDA")) pda: string,
  ) {
    const { marketplace, providersCount, activeOffersCount } =
      await this.marketplaces.getDetailByPda(pda);

    return buildResponse(
      {
        ...marketplace,
        providersCount,
        activeOffersCount,
      },
      "Marketplace retrieved successfully",
      true,
    );
  }
}
