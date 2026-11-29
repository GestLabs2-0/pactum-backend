import {
  Controller,
  Get,
  Inject,
  Param,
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
