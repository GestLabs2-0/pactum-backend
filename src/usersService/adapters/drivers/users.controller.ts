import {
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
import type { ForManagingUsers } from "@/src/usersService/ports/drivers/ForManagingUsers";
import { FOR_MANAGING_USERS } from "@/src/usersService/tokens";

@Controller("users")
export class UsersController {
  constructor(
    @Inject(FOR_MANAGING_USERS)
    private readonly users: ForManagingUsers,
  ) {}

  @Post("attestation")
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  async issueAttestation(
    @CurrentUser() authUser: AuthenticatedUser | undefined,
  ) {
    if (!authUser) {
      throw new UnauthorizedException("Authentication required");
    }

    const result = await this.users.issueMockAttestation(authUser.privyDid);
    return buildResponse(result, "Attestation issued successfully", true);
  }
}
