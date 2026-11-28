import { NotFoundException } from "@nestjs/common";

import { UsersCore } from "@/src/usersService/app/usersCore";
import type { User } from "@/src/usersService/entities/user.entity";
import type {
  ForUsersRepo,
  UserProfileWithRoles,
} from "@/src/usersService/ports/drivens/ForUsersRepo";

describe("UsersCore - getMe", () => {
  const makeRepo = (): jest.Mocked<ForUsersRepo> => ({
    findByPrivyDid: jest.fn(),
    findProfileWithRolesByPrivyDid: jest.fn(),
  });

  it("returns user profile with client and provider roles", async () => {
    const repo = makeRepo();
    const expected: UserProfileWithRoles = {
      user: {
        id: "user-uuid-1",
        privyDid: "did:privy:abc",
        walletAddress: "11111111111111111111111111111111",
        email: "alice@example.com",
        name: "Alice",
        isVerified: false,
        attestation: null,
        userMainAcc: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as User,
      clientProfiles: [],
      providerProfiles: [],
    };

    repo.findProfileWithRolesByPrivyDid.mockResolvedValue(expected);
    const core = new UsersCore(repo);

    const result = await core.getMe("did:privy:abc");
    expect(result).toEqual(expected);
  });

  it("throws NotFoundException when user does not exist", async () => {
    const repo = makeRepo();
    repo.findProfileWithRolesByPrivyDid.mockResolvedValue(null);
    const core = new UsersCore(repo);

    await expect(core.getMe("did:privy:missing")).rejects.toThrow(
      NotFoundException,
    );
  });
});
