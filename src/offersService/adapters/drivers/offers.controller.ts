import { Controller, Get, Inject, Query } from "@nestjs/common";

import { buildPaginatedResponse } from "@/shared/utils/buildResponse";
import type { ListOffersQueryDto } from "@/src/offersService/app/schemas/offer.schemas";
import type { ForManagingOffers } from "@/src/offersService/ports/drivers/ForManagingOffers";
import { FOR_MANAGING_OFFERS } from "@/src/offersService/tokens";

@Controller("offers")
export class OffersController {
  constructor(
    @Inject(FOR_MANAGING_OFFERS)
    private readonly offers: ForManagingOffers,
  ) {}

  @Get()
  async list(@Query() query: ListOffersQueryDto) {
    const limit = query.limit ?? 10;
    const offset = query.offset ?? 0;

    const [items, total] = await this.offers.listActiveByMarketplace(
      query.marketplacePda,
      limit,
      offset,
    );

    return buildPaginatedResponse(
      items,
      "Offers retrieved successfully",
      true,
      {
        skip: offset,
        limit,
        total,
      },
    );
  }
}
