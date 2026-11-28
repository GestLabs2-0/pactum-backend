import { UsersCore } from "@/src/usersService/app/usersCore";
import type { ForUsersRepo } from "@/src/usersService/ports/drivens/ForUsersRepo";

export function compose(repo: ForUsersRepo): UsersCore {
  return new UsersCore(repo);
}
