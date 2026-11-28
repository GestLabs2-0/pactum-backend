import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";

export interface AuthenticatedUser {
  privyDid: string;
  walletAddress?: string;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{
      headers?: Record<string, string | undefined>;
      user?: AuthenticatedUser;
    }>();
    const authHeader = request.headers?.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      throw new UnauthorizedException("Missing bearer token");
    }
    // Privy JWKS verification will be wired during auth feature implementation.
    return true;
  }
}
