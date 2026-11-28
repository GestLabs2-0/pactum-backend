import { Controller, Get, Inject, Param } from "@nestjs/common";

import { ParseSolAddrPipe } from "@/shared/pipes/parseSolAddr.pipe";
import { buildResponse } from "@/shared/utils/buildResponse";
import type { ForManagingOffers } from "@/src/offersService/ports/drivers/ForManagingOffers";
import { FOR_MANAGING_OFFERS } from "@/src/offersService/tokens";

@Controller("offers")
export class OffersController {
  constructor(
    @Inject(FOR_MANAGING_OFFERS)
    private readonly offers: ForManagingOffers,
  ) {}

  @Get(":pda")
  async getByPda(
    @Param("pda", new ParseSolAddrPipe("Invalid offer PDA")) pda: string,
  ) {
    const { offer, recentReviews } = await this.offers.getDetailByPda(pda);
    return buildResponse(
      {
        ...offer,
        recentReviews,
      },
      "Offer retrieved successfully",
      true,
    );
  }
}
