import { NotFoundException } from "@nestjs/common";

import type { ForUsersRepo } from "@/src/usersService/ports/drivens/ForUsersRepo";
import type { ForManagingUsers } from "@/src/usersService/ports/drivers/ForManagingUsers";

export class UsersCore implements ForManagingUsers {
  constructor(private readonly repo: ForUsersRepo) {}

  getByPrivyDid(privyDid: string) {
    return this.repo.findByPrivyDid(privyDid);
  }

  async getMe(privyDid: string) {
    const profile = await this.repo.findProfileWithRolesByPrivyDid(privyDid);
    if (!profile) {
      throw new NotFoundException("User not found");
    }
    return profile;
  }
}
