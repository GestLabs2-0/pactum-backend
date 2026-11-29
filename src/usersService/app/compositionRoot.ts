import { UsersCore } from "@/src/usersService/app/usersCore";
import type { ForSasAttestation } from "@/src/usersService/ports/drivens/ForSasAttestation";
import type { ForUsersRepo } from "@/src/usersService/ports/drivens/ForUsersRepo";

export function compose(
  repo: ForUsersRepo,
  sasAttestation?: ForSasAttestation,
): UsersCore {
  return new UsersCore(repo, sasAttestation);
}
