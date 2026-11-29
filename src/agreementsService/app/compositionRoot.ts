import { AgreementsCore } from "@/src/agreementsService/app/agreementsCore";
import type { ForAgreementsRepo } from "@/src/agreementsService/ports/drivens/ForAgreementsRepo";

export function compose(repo: ForAgreementsRepo): AgreementsCore {
  return new AgreementsCore(repo);
}
