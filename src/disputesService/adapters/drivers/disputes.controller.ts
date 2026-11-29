import { Controller, Inject } from "@nestjs/common";

import type { ForManagingDisputes } from "@/src/disputesService/ports/drivers/ForManagingDisputes";
import { FOR_MANAGING_DISPUTES } from "@/src/disputesService/tokens";

@Controller("disputes")
export class DisputesController {
  constructor(
    @Inject(FOR_MANAGING_DISPUTES)
    readonly _disputes: ForManagingDisputes,
  ) {}
}
