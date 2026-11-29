import {
  createPublicKey,
  type KeyObject,
  type JsonWebKey as NodeJsonWebKey,
} from "node:crypto";
import {
  Inject,
  Injectable,
  Optional,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as jwt from "jsonwebtoken";

export interface AuthenticatedUser {
  privyDid: string;
  walletAddress?: string;
}

interface PrivyLinkedAccount {
  type?: string;
  chain_type?: string;
  address?: string;
}

interface PrivyJwtPayload extends jwt.JwtPayload {
  sub?: string;
  wallet_address?: string;
  linked_accounts?: PrivyLinkedAccount[];
}

interface JwkWithKid extends NodeJsonWebKey {
  kid?: string;
}

export const SIGNING_KEY_RESOLVER = Symbol("SIGNING_KEY_RESOLVER");

export type SigningKeyResolver = (
  kid?: string,
) => Promise<string | Buffer | KeyObject>;

const JWKS_CACHE_TTL_MS = 600_000;

@Injectable()
export class PrivyJwksService {
  private readonly keyCache = new Map<
    string,
    { key: KeyObject; expiresAt: number }
  >();
  private readonly customKeyResolver?: SigningKeyResolver;

  constructor(
    @Inject(ConfigService) private readonly configService: ConfigService,
    @Optional()
    @Inject(SIGNING_KEY_RESOLVER)
    customKeyResolver?: SigningKeyResolver,
  ) {
    this.customKeyResolver = customKeyResolver;
  }

  private getAppId(): string {
    const appId = this.configService.get<string>("PRIVY_APP_ID");
    if (!appId) {
      throw new UnauthorizedException("PRIVY_APP_ID is not configured");
    }
    return appId;
  }

  private async resolveSigningKey(
    appId: string,
    kid?: string,
  ): Promise<string | Buffer | KeyObject> {
    if (this.customKeyResolver) {
      return this.customKeyResolver(kid);
    }

    const cacheKey = `${appId}:${kid ?? "default"}`;
    const cached = this.keyCache.get(cacheKey);
    if (cached && Date.now() < cached.expiresAt) {
      return cached.key;
    }

    const jwksUri = `https://auth.privy.io/api/v1/apps/${appId}/jwks.json`;
    const response = await fetch(jwksUri);
    if (!response.ok) {
      throw new UnauthorizedException("Unable to fetch JWKS");
    }

    const body = (await response.json()) as { keys?: JwkWithKid[] };
    const keys = body.keys ?? [];
    const matched = kid ? keys.find((k) => k.kid === kid) : keys[0];
    if (!matched) {
      throw new UnauthorizedException("Signing key not found");
    }

    const keyObject = createPublicKey({
      key: matched,
      format: "jwk",
    });
    this.keyCache.set(cacheKey, {
      key: keyObject,
      expiresAt: Date.now() + JWKS_CACHE_TTL_MS,
    });
    return keyObject;
  }

  async verifyToken(token: string): Promise<AuthenticatedUser> {
    const appId = this.getAppId();
    const decoded = jwt.decode(token, { complete: true });
    if (!decoded || typeof decoded === "string") {
      throw new UnauthorizedException("Invalid authentication token");
    }

    try {
      const publicKey = await this.resolveSigningKey(appId, decoded.header.kid);
      const payload = jwt.verify(token, publicKey, {
        issuer: "privy.io",
        audience: appId,
        algorithms: ["ES256", "RS256"],
      }) as PrivyJwtPayload;

      if (!payload.sub) {
        throw new UnauthorizedException("Token missing subject");
      }

      const solanaLinked = payload.linked_accounts?.find(
        (acc) => acc.chain_type === "solana" && typeof acc.address === "string",
      );

      return {
        privyDid: payload.sub,
        walletAddress: payload.wallet_address ?? solanaLinked?.address,
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException("Invalid authentication token");
    }
  }
}
