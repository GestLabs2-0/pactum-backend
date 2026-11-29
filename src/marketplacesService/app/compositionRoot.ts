import { MarketplacesCore } from "@/src/marketplacesService/app/marketplacesCore";
import type { ForMarketplacesRepo } from "@/src/marketplacesService/ports/drivens/ForMarketplacesRepo";

export function compose(repo: ForMarketplacesRepo): MarketplacesCore {
  return new MarketplacesCore(repo);
}
