import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";

import { User } from "@/src/usersService/entities/user.entity";
import type { ForUsersRepo } from "@/src/usersService/ports/drivens/ForUsersRepo";

@Injectable()
export class UsersRepoService implements ForUsersRepo {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
  ) {}

  findByPrivyDid(privyDid: string): Promise<User | null> {
    return this.repo.findOne({ where: { privyDid } });
  }
}
