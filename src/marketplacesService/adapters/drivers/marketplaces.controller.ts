import { Controller, Get, Inject, Param, Query } from "@nestjs/common";

import { ParseSolAddrPipe } from "@/shared/pipes/parseSolAddr.pipe";
import {
  buildPaginatedResponse,
  buildResponse,
} from "@/shared/utils/buildResponse";
import type { MarketplaceQueryDto } from "@/src/marketplacesService/app/schemas/marketplace.schemas";
import type { ForManagingMarketplaces } from "@/src/marketplacesService/ports/drivers/ForManagingMarketplaces";
import { FOR_MANAGING_MARKETPLACES } from "@/src/marketplacesService/tokens";

@Controller("marketplaces")
export class MarketplacesController {
  constructor(
    @Inject(FOR_MANAGING_MARKETPLACES)
    private readonly marketplaces: ForManagingMarketplaces,
  ) {}

  @Get()
  async list(@Query() query: MarketplaceQueryDto) {
    const limit = query.limit ?? 10;
    const offset = query.offset ?? 0;

    const [items, total] = await this.marketplaces.listPaginated({
      activeOnly: query.activeOnly,
      limit,
      offset,
    });

    return buildPaginatedResponse(
      items,
      "Marketplaces retrieved successfully",
      true,
      {
        skip: offset,
        limit,
        total,
      },
    );
  }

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
