import { IndexerCore } from "@/src/indexerService/app/indexerCore";
import type { ForIndexerRepo } from "@/src/indexerService/ports/drivens/ForIndexerRepo";

export function compose(repo: ForIndexerRepo): IndexerCore {
  return new IndexerCore(repo);
}
