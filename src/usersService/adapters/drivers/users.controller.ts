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
import type { SyncUserDto } from "@/src/usersService/app/schemas/user.schemas";
import type { ForManagingUsers } from "@/src/usersService/ports/drivers/ForManagingUsers";
import { FOR_MANAGING_USERS } from "@/src/usersService/tokens";

@Controller("users")
export class UsersController {
  constructor(
    @Inject(FOR_MANAGING_USERS)
    private readonly users: ForManagingUsers,
  ) {}

  @Post("sync")
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  async sync(
    @CurrentUser() authUser: AuthenticatedUser | undefined,
    @Body() body: SyncUserDto,
  ) {
    if (!authUser) {
      throw new UnauthorizedException("Authentication required");
    }

    const user = await this.users.syncUser({
      privyDid: authUser.privyDid,
      walletAddress: authUser.walletAddress ?? body.walletAddress,
      email: body.email,
      name: body.name,
    });

    return buildResponse(user, "User synced successfully", true);
  }
}
