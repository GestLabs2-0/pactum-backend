import { Global, Module } from "@nestjs/common";

import { JwtAuthGuard } from "@/shared/auth/jwtAuth.guard";

@Global()
@Module({
  providers: [JwtAuthGuard],
  exports: [JwtAuthGuard],
})
export class AuthModule {}
