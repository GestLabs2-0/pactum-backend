export interface IssueSasAttestationParams {
  walletAddress: string;
  documentId?: string;
  kycLevel?: number;
  verified?: boolean;
  expiry?: bigint;
}

export interface IssuedSasAttestation {
  sasProgramId: string;
  credentialPda: string;
  schemaPda: string;
  attestationPda: string;
  identityPda: string;
  documentId: string;
  signature: string | null;
  alreadyExists: boolean;
}

export interface ForSasAttestation {
  issueSasAttestation(
    params: IssueSasAttestationParams,
  ): Promise<IssuedSasAttestation>;
}
