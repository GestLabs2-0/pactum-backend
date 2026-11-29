import { Global, Module } from "@nestjs/common";

import { InMemoryCacheService } from "@/shared/cache/inMemoryCache.service";

@Global()
@Module({
  providers: [InMemoryCacheService],
  exports: [InMemoryCacheService],
})
export class CacheModule {}
