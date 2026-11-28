import { Controller, Inject } from "@nestjs/common";

import type { ForManagingOffers } from "@/src/offersService/ports/drivers/ForManagingOffers";
import { FOR_MANAGING_OFFERS } from "@/src/offersService/tokens";

@Controller("offers")
export class OffersController {
  constructor(
    @Inject(FOR_MANAGING_OFFERS)
    readonly _offers: ForManagingOffers,
  ) {}
}
