import { OffersCore } from "@/src/offersService/app/offersCore";
import type { ForOffersRepo } from "@/src/offersService/ports/drivens/ForOffersRepo";

export function compose(repo: ForOffersRepo): OffersCore {
  return new OffersCore(repo);
}
