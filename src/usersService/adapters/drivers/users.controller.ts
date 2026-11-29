import {
  Body,
  Controller,
  Get,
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
import type {
  IssueSasAttestationDto,
  SyncUserDto,
} from "@/src/usersService/app/schemas/user.schemas";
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

  @Post("attestations")
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  async issueSasAttestation(
    @CurrentUser() authUser: AuthenticatedUser | undefined,
    @Body() body: IssueSasAttestationDto,
  ) {
    if (!authUser) {
      throw new UnauthorizedException("Authentication required");
    }

    const result = await this.users.issueSasAttestation(
      authUser.privyDid,
      body,
    );
    return buildResponse(result, "SAS attestation issued successfully", true);
  }
}
