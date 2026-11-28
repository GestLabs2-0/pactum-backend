import type { User } from "@/src/usersService/entities/user.entity";

export interface UpsertUserData {
  privyDid: string;
  walletAddress: string;
  email?: string;
  name?: string;
}

export interface ForUsersRepo {
  findByPrivyDid(privyDid: string): Promise<User | null>;
  upsertByPrivyDid(data: UpsertUserData): Promise<User>;
}
