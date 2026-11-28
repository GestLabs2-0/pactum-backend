import { Controller, Inject } from "@nestjs/common";

import type { ForManagingMarketplaces } from "@/src/marketplacesService/ports/drivers/ForManagingMarketplaces";
import { FOR_MANAGING_MARKETPLACES } from "@/src/marketplacesService/tokens";

@Controller("marketplaces")
export class MarketplacesController {
  constructor(
    @Inject(FOR_MANAGING_MARKETPLACES)
    readonly _marketplaces: ForManagingMarketplaces,
  ) {}
}
