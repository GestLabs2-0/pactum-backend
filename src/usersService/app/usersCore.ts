import { BadRequestException, NotFoundException } from "@nestjs/common";

import type { ForUsersRepo } from "@/src/usersService/ports/drivens/ForUsersRepo";
import type {
  ForManagingUsers,
  SyncUserCommand,
} from "@/src/usersService/ports/drivers/ForManagingUsers";

export class UsersCore implements ForManagingUsers {
  constructor(private readonly repo: ForUsersRepo) {}

  getByPrivyDid(privyDid: string) {
    return this.repo.findByPrivyDid(privyDid);
  }

  async syncUser(command: SyncUserCommand) {
    if (!command.walletAddress) {
      throw new BadRequestException("Wallet address is required");
    }

    return this.repo.upsertByPrivyDid({
      privyDid: command.privyDid,
      walletAddress: command.walletAddress,
      email: command.email,
      name: command.name,
    });
  }

  async getMe(privyDid: string) {
    const profile = await this.repo.findProfileWithRolesByPrivyDid(privyDid);
    if (!profile) {
      throw new NotFoundException("User not found");
    }
    return profile;
  }
}
