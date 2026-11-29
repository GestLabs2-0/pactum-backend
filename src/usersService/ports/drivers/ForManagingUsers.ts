import type { User } from "@/src/usersService/entities/user.entity";
import type { UserProfileWithRoles } from "@/src/usersService/ports/drivens/ForUsersRepo";

export interface SyncUserCommand {
  privyDid: string;
  walletAddress?: string;
  email?: string;
  name?: string;
}

export interface AttestationResult {
  isVerified: boolean;
  attestation: string;
}

export interface IssueSasAttestationCommand {
  documentId?: string;
  kycLevel?: number;
  expiry?: number;
}

export interface SasAttestationResult {
  isVerified: boolean;
  attestation: string;
  sasProgramId: string;
  credentialPda: string;
  schemaPda: string;
  attestationPda: string;
  identityPda: string;
  documentId: string;
  signature: string | null;
  alreadyExists: boolean;
}

export interface ForManagingUsers {
  getByPrivyDid(privyDid: string): Promise<User | null>;
  syncUser(command: SyncUserCommand): Promise<User>;
  getMe(privyDid: string): Promise<UserProfileWithRoles>;
  issueMockAttestation(privyDid: string): Promise<AttestationResult>;
  issueSasAttestation(
    privyDid: string,
    command?: IssueSasAttestationCommand,
  ): Promise<SasAttestationResult>;
}
