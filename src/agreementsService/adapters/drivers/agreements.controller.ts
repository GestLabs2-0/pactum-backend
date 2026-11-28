import {
  Controller,
  Get,
  Inject,
  Query,
  UnauthorizedException,
  UseGuards,
} from "@nestjs/common";

import { CurrentUser } from "@/shared/auth/currentUser.decorator";
import {
  type AuthenticatedUser,
  JwtAuthGuard,
} from "@/shared/auth/jwtAuth.guard";
import { buildPaginatedResponse } from "@/shared/utils/buildResponse";
import type { ListAgreementsQueryDto } from "@/src/agreementsService/app/schemas/agreement.schemas";
import type { ForManagingAgreements } from "@/src/agreementsService/ports/drivers/ForManagingAgreements";
import { FOR_MANAGING_AGREEMENTS } from "@/src/agreementsService/tokens";

@Controller("agreements")
export class AgreementsController {
  constructor(
    @Inject(FOR_MANAGING_AGREEMENTS)
    private readonly agreements: ForManagingAgreements,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async list(
    @CurrentUser() authUser: AuthenticatedUser | undefined,
    @Query() query: ListAgreementsQueryDto,
  ) {
    if (!authUser) {
      throw new UnauthorizedException("Authentication required");
    }

    const limit = query.limit ?? 10;
    const offset = query.offset ?? 0;

    const [items, total] = await this.agreements.listByUserRole(
      authUser.privyDid,
      query.role,
      limit,
      offset,
    );

    return buildPaginatedResponse(
      items,
      "Agreements retrieved successfully",
      true,
      {
        skip: offset,
        limit,
        total,
      },
    );
  }
}
