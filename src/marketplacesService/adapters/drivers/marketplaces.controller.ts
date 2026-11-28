import { Controller, Get, Inject, Query } from "@nestjs/common";

import { buildPaginatedResponse } from "@/shared/utils/buildResponse";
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
}
