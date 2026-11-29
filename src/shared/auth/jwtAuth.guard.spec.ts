import { generateKeyPairSync } from "node:crypto";
import { type ExecutionContext, UnauthorizedException } from "@nestjs/common";
import type { ConfigService } from "@nestjs/config";
import * as jwt from "jsonwebtoken";

import { JwtAuthGuard } from "@/shared/auth/jwtAuth.guard";
import { PrivyJwksService } from "@/shared/auth/privyJwks.service";

describe("PrivyJwksService & JwtAuthGuard", () => {
  const { publicKey, privateKey } = generateKeyPairSync("ec", {
    namedCurve: "P-256",
  });

  const appId = "privy-test-app-id";
  const configService = {
    get: (key: string) => (key === "PRIVY_APP_ID" ? appId : undefined),
  } as unknown as ConfigService;

  const verificationKey = publicKey
    .export({ type: "spki", format: "pem" })
    .toString();

  const service = new PrivyJwksService(configService, verificationKey);
  const guard = new JwtAuthGuard(service);

  const createContext = (authorization?: string) => {
    const request: {
      headers: Record<string, string | undefined>;
      user?: unknown;
    } = {
      headers: authorization ? { authorization } : {},
    };
    return {
      request,
      context: {
        switchToHttp: () => ({
          getRequest: () => request,
        }),
      } as unknown as ExecutionContext,
    };
  };

  it("verifies a valid Privy JWT and attaches user to request", async () => {
    const token = jwt.sign(
      {
        sub: "did:privy:user123",
        sid: "session-123",
      },
      privateKey,
      {
        algorithm: "ES256",
        issuer: "privy.io",
        audience: appId,
        keyid: "test-kid",
        expiresIn: "5m",
      },
    );

    const { context, request } = createContext(`Bearer ${token}`);
    const allowed = await guard.canActivate(context);

    expect(allowed).toBe(true);
    expect(request.user).toEqual({
      privyDid: "did:privy:user123",
    });
  });

  it("rejects missing bearer token", async () => {
    const { context } = createContext();

    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it("rejects token with invalid audience", async () => {
    const token = jwt.sign(
      { sub: "did:privy:user123", sid: "session-123" },
      privateKey,
      {
        algorithm: "ES256",
        issuer: "privy.io",
        audience: "wrong-app-id",
        expiresIn: "5m",
      },
    );

    const { context } = createContext(`Bearer ${token}`);

    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
