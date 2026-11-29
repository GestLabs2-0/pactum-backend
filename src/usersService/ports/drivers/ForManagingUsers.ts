import type { User } from "@/src/usersService/entities/user.entity";

export interface SyncUserCommand {
  privyDid: string;
  walletAddress?: string;
  email?: string;
  name?: string;
}

export interface ForManagingUsers {
  getByPrivyDid(privyDid: string): Promise<User | null>;
  syncUser(command: SyncUserCommand): Promise<User>;
}
