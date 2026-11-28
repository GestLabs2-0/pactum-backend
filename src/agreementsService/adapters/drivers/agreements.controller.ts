import { Controller, Inject } from "@nestjs/common";

import type { ForManagingAgreements } from "@/src/agreementsService/ports/drivers/ForManagingAgreements";
import { FOR_MANAGING_AGREEMENTS } from "@/src/agreementsService/tokens";

@Controller("agreements")
export class AgreementsController {
  constructor(
    @Inject(FOR_MANAGING_AGREEMENTS)
    readonly _agreements: ForManagingAgreements,
  ) {}
}
