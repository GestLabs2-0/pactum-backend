import { Global, Module } from "@nestjs/common";

import { JwtAuthGuard } from "@/shared/auth/jwtAuth.guard";
import { PrivyJwksService } from "@/shared/auth/privyJwks.service";

@Global()
@Module({
  providers: [PrivyJwksService, JwtAuthGuard],
  exports: [PrivyJwksService, JwtAuthGuard],
})
export class AuthModule {}
