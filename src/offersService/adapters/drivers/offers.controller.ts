import {
  Body,
  Controller,
  Get,
  HttpCode,
  Inject,
  Param,
  Post,
  Query,
  UnauthorizedException,
  UseGuards,
} from "@nestjs/common";

import { CurrentUser } from "@/shared/auth/currentUser.decorator";
import {
  type AuthenticatedUser,
  JwtAuthGuard,
} from "@/shared/auth/jwtAuth.guard";
import { ParseSolAddrPipe } from "@/shared/pipes/parseSolAddr.pipe";
import {
  buildPaginatedResponse,
  buildResponse,
} from "@/shared/utils/buildResponse";
import type {
  CreateOfferDraftDto,
  ListOffersQueryDto,
} from "@/src/offersService/app/schemas/offer.schemas";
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
