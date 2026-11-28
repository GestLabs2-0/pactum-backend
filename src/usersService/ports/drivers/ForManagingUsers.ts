import type { User } from "@/src/usersService/entities/user.entity";

export interface ForManagingUsers {
  getByPrivyDid(privyDid: string): Promise<User | null>;
}
