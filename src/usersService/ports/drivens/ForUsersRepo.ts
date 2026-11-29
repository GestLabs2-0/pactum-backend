import type { MarketplaceClient } from "@/src/marketplacesService/entities/marketplaceClient.entity";
import type { MarketplaceProvider } from "@/src/marketplacesService/entities/marketplaceProvider.entity";
import type { User } from "@/src/usersService/entities/user.entity";

export interface UpsertUserData {
  privyDid: string;
  walletAddress: string;
  email?: string;
  name?: string;
}

export interface UserProfileWithRoles {
  user: User;
  clientProfiles: MarketplaceClient[];
  providerProfiles: MarketplaceProvider[];
}

export interface ForUsersRepo {
  findByPrivyDid(privyDid: string): Promise<User | null>;
  upsertByPrivyDid(data: UpsertUserData): Promise<User>;
  findProfileWithRolesByPrivyDid(
    privyDid: string,
  ): Promise<UserProfileWithRoles | null>;
  issueAttestation(privyDid: string, attestation: string): Promise<User | null>;
}
