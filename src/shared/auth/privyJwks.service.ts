import {
  Inject,
  Injectable,
  Optional,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrivyClient, verifyAccessToken } from "@privy-io/node";

export interface AuthenticatedUser {
  privyDid: string;
  walletAddress?: string;
}

export const PRIVY_VERIFICATION_KEY = Symbol("PRIVY_VERIFICATION_KEY");

@Injectable()
export class PrivyJwksService {
  private client: PrivyClient | null = null;
  private cachedAppId: string | null = null;

  constructor(
    @Inject(ConfigService) private readonly configService: ConfigService,
    @Optional()
    @Inject(PRIVY_VERIFICATION_KEY)
    private readonly verificationKey?: string,
  ) {}

  private getAppId(): string {
    const appId = this.configService.get<string>("PRIVY_APP_ID");
    if (!appId) {
      throw new UnauthorizedException("PRIVY_APP_ID is not configured");
    }
    return appId;
  }

  private getClient(appId: string): PrivyClient {
    if (this.client && this.cachedAppId === appId) {
      return this.client;
    }
    const appSecret = this.configService.get<string>("PRIVY_APP_SECRET") ?? "";
    this.client = new PrivyClient({
      appId,
      appSecret,
    });
    this.cachedAppId = appId;
    return this.client;
  }

  private async resolveSolanaWallet(
    client: PrivyClient,
    userId: string,
  ): Promise<string | undefined> {
    const appSecret = this.configService.get<string>("PRIVY_APP_SECRET");
    if (!appSecret) {
      return undefined;
    }

    try {
      const user = await client.users()._get(userId);
      const solanaAccount = user.linked_accounts.find(
        (account) =>
          "chain_type" in account &&
          account.chain_type === "solana" &&
          "address" in account &&
          typeof account.address === "string",
      );
      return solanaAccount && "address" in solanaAccount
        ? String(solanaAccount.address)
        : undefined;
    } catch {
      return undefined;
    }
  }

  async verifyToken(token: string): Promise<AuthenticatedUser> {
    const appId = this.getAppId();

    try {
      const verified = this.verificationKey
        ? await verifyAccessToken({
            access_token: token,
            app_id: appId,
            verification_key: this.verificationKey,
          })
        : await this.getClient(appId).utils().auth().verifyAccessToken(token);

      if (!verified.user_id) {
        throw new UnauthorizedException("Token missing subject");
      }

      const walletAddress = this.verificationKey
        ? undefined
        : await this.resolveSolanaWallet(
            this.getClient(appId),
            verified.user_id,
          );

      return {
        privyDid: verified.user_id,
        ...(walletAddress ? { walletAddress } : {}),
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException("Invalid authentication token");
    }
  }
}
