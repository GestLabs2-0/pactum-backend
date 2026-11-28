import type { ForUsersRepo } from "@/src/usersService/ports/drivens/ForUsersRepo";
import type { ForManagingUsers } from "@/src/usersService/ports/drivers/ForManagingUsers";

export class UsersCore implements ForManagingUsers {
  constructor(private readonly repo: ForUsersRepo) {}

  getByPrivyDid(privyDid: string) {
    return this.repo.findByPrivyDid(privyDid);
  }
}
