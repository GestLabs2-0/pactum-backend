import {
  Body,
  Controller,
  HttpCode,
  Inject,
  Post,
  UnauthorizedException,
  UseGuards,
} from "@nestjs/common";

import { CurrentUser } from "@/shared/auth/currentUser.decorator";
import {
  type AuthenticatedUser,
  JwtAuthGuard,
} from "@/shared/auth/jwtAuth.guard";
import { buildResponse } from "@/shared/utils/buildResponse";
import type { CreateOfferDraftDto } from "@/src/offersService/app/schemas/offer.schemas";
import type { ForManagingOffers } from "@/src/offersService/ports/drivers/ForManagingOffers";
import { FOR_MANAGING_OFFERS } from "@/src/offersService/tokens";

@Controller("offers")
export class OffersController {
  constructor(
    @Inject(FOR_MANAGING_OFFERS)
    private readonly offers: ForManagingOffers,
  ) {}

  @Post("draft")
  @HttpCode(201)
  @UseGuards(JwtAuthGuard)
  async createDraft(
    @CurrentUser() authUser: AuthenticatedUser | undefined,
    @Body() body: CreateOfferDraftDto,
  ) {
    if (!authUser) {
      throw new UnauthorizedException("Authentication required");
    }

    const result = await this.offers.createDraft(authUser.privyDid, body);
    return buildResponse(result, "Offer draft created successfully", true);
  }
}
