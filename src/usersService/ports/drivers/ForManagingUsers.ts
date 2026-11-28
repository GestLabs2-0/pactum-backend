import type { User } from "@/src/usersService/entities/user.entity";
import type { UserProfileWithRoles } from "@/src/usersService/ports/drivens/ForUsersRepo";

export interface ForManagingUsers {
  getByPrivyDid(privyDid: string): Promise<User | null>;
  getMe(privyDid: string): Promise<UserProfileWithRoles>;
}
