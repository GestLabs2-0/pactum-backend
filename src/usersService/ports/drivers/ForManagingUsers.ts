import type { User } from "@/src/usersService/entities/user.entity";

export interface AttestationResult {
  isVerified: boolean;
  attestation: string;
}

export interface ForManagingUsers {
  getByPrivyDid(privyDid: string): Promise<User | null>;
  issueMockAttestation(privyDid: string): Promise<AttestationResult>;
}
