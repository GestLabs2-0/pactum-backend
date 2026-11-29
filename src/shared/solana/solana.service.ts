import { PACTUM_CORE_PROGRAM_ADDRESS } from "@GestLabs2-0/pactum-core";
import { createHash, randomUUID } from "node:crypto";
import {
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { SolanaSigner } from "@solana/keychain";
import {
  type Address,
  address,
  appendTransactionMessageInstruction,
  assertIsSendableTransaction,
  assertIsTransactionWithBlockhashLifetime,
  assertIsTransactionWithinSizeLimit,
  compileTransaction,
  createSolanaRpc,
  createSolanaRpcSubscriptions,
  createTransactionMessage,
  getProgramDerivedAddress,
  getSignatureFromTransaction,
  pipe,
  sendAndConfirmTransactionFactory,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signTransactionMessageWithSigners,
} from "@solana/kit";
import {
  deriveAttestationPda,
  fetchMaybeAttestation,
  fetchMaybeSchema,
  getCreateAttestationInstruction,
  SOLANA_ATTESTATION_SERVICE_PROGRAM_ADDRESS,
  serializeAttestationData,
} from "sas-lib";

const DEFAULT_SAS_CREDENTIAL_PDA =
  "FJun3PokfoqR3a2UppkPL4SoeYrXk5PgF12fDmn8iM8P";
const DEFAULT_SAS_SCHEMA_PDA = "FcGCaqkRZebfvogMB5w4x7oFYLmTLJQQ1vEomVxkPSLw";

export interface IssueSasAttestationInput {
  walletAddress: string;
  documentId?: string;
  kycLevel?: number;
  verified?: boolean;
  expiry?: bigint;
}

export interface IssueSasAttestationOutput {
  sasProgramId: string;
  credentialPda: string;
  schemaPda: string;
  attestationPda: string;
  identityPda: string;
  documentId: string;
  signature: string | null;
  alreadyExists: boolean;
}

function deriveWsUrl(rpcUrl: string): string {
  if (rpcUrl.startsWith("https://")) {
    return `wss://${rpcUrl.slice("https://".length)}`;
  }
  if (rpcUrl.startsWith("http://")) {
    return `ws://${rpcUrl.slice("http://".length)}`;
  }
  return rpcUrl;
}

const dynamicImport = new Function("specifier", "return import(specifier)") as <
  T,
>(
  specifier: string,
) => Promise<T>;

@Injectable()
export class SolanaService {
  readonly rpcUrl: string;
  readonly wsUrl: string;
  readonly rpc: ReturnType<typeof createSolanaRpc>;
  readonly rpcSubscriptions: ReturnType<typeof createSolanaRpcSubscriptions>;
  readonly sasProgramId: string;
  readonly sasCredentialPda: string;
  readonly sasSchemaPda: string;
  readonly pactumCoreProgramId: string;

  private readonly logger = new Logger(SolanaService.name);
  private readonly privateKeyPath?: string;
  private readonly privateKeyString?: string;
  private signerPromise: Promise<SolanaSigner> | null = null;

  constructor(@Inject(ConfigService) configService: ConfigService) {
    this.rpcUrl = configService.get<string>(
      "SOLANA_RPC_URL",
      "https://api.devnet.solana.com",
    );
    const configuredWsUrl = configService.get<string>("SOLANA_WS_URL");
    this.wsUrl = configuredWsUrl?.trim()
      ? configuredWsUrl.trim()
      : deriveWsUrl(this.rpcUrl);

    this.rpc = createSolanaRpc(this.rpcUrl);
    this.rpcSubscriptions = createSolanaRpcSubscriptions(this.wsUrl);

    this.sasProgramId =
      configService.get<string>("SAS_PROGRAM_ID")?.trim() ||
      SOLANA_ATTESTATION_SERVICE_PROGRAM_ADDRESS;
    this.sasCredentialPda =
      configService.get<string>("SAS_CREDENTIAL_PDA")?.trim() ||
      DEFAULT_SAS_CREDENTIAL_PDA;
    this.sasSchemaPda =
      configService.get<string>("SAS_SCHEMA_PDA")?.trim() ||
      DEFAULT_SAS_SCHEMA_PDA;
    this.pactumCoreProgramId =
      configService.get<string>("PACTUM_CORE_PROGRAM_ID")?.trim() ||
      PACTUM_CORE_PROGRAM_ADDRESS;

    this.privateKeyPath = configService.get<string>("PRIVATE_KEY_PATH")?.trim();
    this.privateKeyString = configService
      .get<string>("SAS_AUTHORITY_PRIVATE_KEY")
      ?.trim();
  }

  private async getSigner(): Promise<SolanaSigner> {
    if (!this.signerPromise) {
      if (!this.privateKeyString && !this.privateKeyPath) {
        throw new InternalServerErrorException(
          "SAS authority signer is not configured (set PRIVATE_KEY_PATH or SAS_AUTHORITY_PRIVATE_KEY)",
        );
      }

      this.signerPromise = (async () => {
        const { createMemorySigner } =
          await dynamicImport<typeof import("@solana/keychain")>(
            "@solana/keychain",
          );
        return createMemorySigner(
          this.privateKeyString
            ? { privateKeyString: this.privateKeyString }
            : { privateKeyPath: this.privateKeyPath },
        );
      })();
    }

    return this.signerPromise;
  }

  private async deriveIdentityPda(
    attestationData: Uint8Array,
  ): Promise<Address> {
    const idHash = createHash("sha256").update(attestationData).digest();
    const [identityPda] = await getProgramDerivedAddress({
      programAddress: address(this.pactumCoreProgramId),
      seeds: [new TextEncoder().encode("identity"), idHash],
    });
    return identityPda;
  }

  async issueSasAttestation(
    input: IssueSasAttestationInput,
  ): Promise<IssueSasAttestationOutput> {
    const nonceAddress = address(input.walletAddress);
    const credentialAddress = address(this.sasCredentialPda);
    const schemaAddress = address(this.sasSchemaPda);
    const sasProgramAddress = address(this.sasProgramId);

    const [attestationPda] = await deriveAttestationPda({
      credential: credentialAddress as never,
      schema: schemaAddress as never,
      nonce: nonceAddress as never,
    });

    const documentId = input.documentId ?? `pactum-kyc-${randomUUID()}`;

    const existing = await fetchMaybeAttestation(
      this.rpc as never,
      attestationPda,
    );
    if (existing.exists) {
      const onChainData = new Uint8Array(existing.data.data);
      const identityPda = await this.deriveIdentityPda(onChainData);
      return {
        sasProgramId: this.sasProgramId,
        credentialPda: this.sasCredentialPda,
        schemaPda: this.sasSchemaPda,
        attestationPda,
        identityPda,
        documentId,
        signature: null,
        alreadyExists: true,
      };
    }

    const schemaAccount = await fetchMaybeSchema(
      this.rpc as never,
      schemaAddress as never,
    );
    if (!schemaAccount.exists) {
      throw new InternalServerErrorException(
        `SAS Schema ${this.sasSchemaPda} not found on-chain`,
      );
    }

    const serializedData = serializeAttestationData(schemaAccount.data, {
      documentId,
      kycLevel: input.kycLevel ?? 1,
      verified: input.verified ?? true,
    });

    const signer = await this.getSigner();
    const instruction = getCreateAttestationInstruction(
      {
        payer: signer as never,
        authority: signer as never,
        credential: credentialAddress as never,
        schema: schemaAddress as never,
        attestation: attestationPda,
        nonce: nonceAddress as never,
        data: serializedData,
        expiry: input.expiry ?? 0n,
      },
      { programAddress: sasProgramAddress as never },
    );

    const { value: latestBlockhash } = await this.rpc
      .getLatestBlockhash()
      .send();

    const txMessage = pipe(
      createTransactionMessage({ version: 0 }),
      (m) => setTransactionMessageFeePayerSigner(signer, m),
      (m) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, m),
      (m) => appendTransactionMessageInstruction(instruction as never, m),
    );

    const signedTx = await signTransactionMessageWithSigners(txMessage);
    assertIsTransactionWithinSizeLimit(compileTransaction(txMessage));
    assertIsSendableTransaction(signedTx);
    assertIsTransactionWithBlockhashLifetime(signedTx);

    const sendAndConfirm = sendAndConfirmTransactionFactory({
      rpc: this.rpc as never,
      rpcSubscriptions: this.rpcSubscriptions as never,
    });

    await sendAndConfirm(signedTx, { commitment: "confirmed" });
    const signature = getSignatureFromTransaction(signedTx);
    const identityPda = await this.deriveIdentityPda(serializedData);

    this.logger.log(
      `Issued SAS attestation ${attestationPda} for ${input.walletAddress} (tx: ${signature})`,
    );

    return {
      sasProgramId: this.sasProgramId,
      credentialPda: this.sasCredentialPda,
      schemaPda: this.sasSchemaPda,
      attestationPda,
      identityPda,
      documentId,
      signature,
      alreadyExists: false,
    };
  }
}
