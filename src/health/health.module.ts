import { Module } from "@nestjs/common";

import { HealthController } from "@/src/health/api/health.controller";

@Module({
  controllers: [HealthController],
})
export class HealthModule {}
