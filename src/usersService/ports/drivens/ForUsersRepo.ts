import type { User } from "@/src/usersService/entities/user.entity";

export interface ForUsersRepo {
  findByPrivyDid(privyDid: string): Promise<User | null>;
}
