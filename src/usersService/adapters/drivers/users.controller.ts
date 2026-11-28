import {
  Controller,
  Get,
  Inject,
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

  @Get("me")
  @UseGuards(JwtAuthGuard)
  async me(@CurrentUser() authUser: AuthenticatedUser | undefined) {
    if (!authUser) {
      throw new UnauthorizedException("Authentication required");
    }

    const { user, clientProfiles, providerProfiles } = await this.users.getMe(
      authUser.privyDid,
    );

    return buildResponse(
      {
        ...user,
        clientProfiles,
        providerProfiles,
      },
      "User profile retrieved successfully",
      true,
    );
  }
}
