import { Controller, Inject } from "@nestjs/common";

import type { ForManagingUsers } from "@/src/usersService/ports/drivers/ForManagingUsers";
import { FOR_MANAGING_USERS } from "@/src/usersService/tokens";

@Controller("users")
export class UsersController {
  constructor(
    @Inject(FOR_MANAGING_USERS)
    private readonly users: ForManagingUsers,
  ) {}
}
