import { DisputesCore } from "@/src/disputesService/app/disputesCore";
import type { ForDisputesRepo } from "@/src/disputesService/ports/drivens/ForDisputesRepo";

export function compose(repo: ForDisputesRepo): DisputesCore {
  return new DisputesCore(repo);
}
