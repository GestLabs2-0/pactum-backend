import { BadRequestException, NotFoundException } from "@nestjs/common";

import { UsersCore } from "@/src/usersService/app/usersCore";
import type { User } from "@/src/usersService/entities/user.entity";
import type {
  ForUsersRepo,
  UpsertUserData,
  UserProfileWithRoles,
} from "@/src/usersService/ports/drivens/ForUsersRepo";

describe("UsersCore", () => {
  const makeRepo = (): jest.Mocked<ForUsersRepo> => ({
    findByPrivyDid: jest.fn(),
    upsertByPrivyDid: jest.fn(),
    findProfileWithRolesByPrivyDid: jest.fn(),
    issueAttestation: jest.fn(),
  });

  it("syncs a user when walletAddress is present", async () => {
    const repo = makeRepo();
    const expected = {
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
    } as User;

    repo.upsertByPrivyDid.mockResolvedValue(expected);
    const core = new UsersCore(repo);

    const result = await core.syncUser({
      privyDid: "did:privy:abc",
      walletAddress: "11111111111111111111111111111111",
      email: "alice@example.com",
      name: "Alice",
    });

    expect(result).toEqual(expected);
    expect(repo.upsertByPrivyDid).toHaveBeenCalledWith({
      privyDid: "did:privy:abc",
      walletAddress: "11111111111111111111111111111111",
      email: "alice@example.com",
      name: "Alice",
    } satisfies UpsertUserData);
  });

  it("throws BadRequestException when walletAddress is missing", async () => {
    const repo = makeRepo();
    const core = new UsersCore(repo);

    await expect(
      core.syncUser({
        privyDid: "did:privy:abc",
      }),
    ).rejects.toThrow(BadRequestException);
    expect(repo.upsertByPrivyDid).not.toHaveBeenCalled();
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

  it("throws NotFoundException when user does not exist on getMe", async () => {
    const repo = makeRepo();
    repo.findProfileWithRolesByPrivyDid.mockResolvedValue(null);
    const core = new UsersCore(repo);

    await expect(core.getMe("did:privy:missing")).rejects.toThrow(
      NotFoundException,
    );
  });

  it("issues mock attestation for existing user", async () => {
    const repo = makeRepo();
    repo.issueAttestation.mockImplementation(
      async (_did, attestation) =>
        ({
          id: "user-uuid-1",
          privyDid: "did:privy:abc",
          walletAddress: "11111111111111111111111111111111",
          email: null,
          name: null,
          isVerified: true,
          attestation,
          userMainAcc: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        }) as User,
    );

    const core = new UsersCore(repo);
    const result = await core.issueMockAttestation("did:privy:abc");

    expect(result.isVerified).toBe(true);
    expect(result.attestation).toMatch(/^mock-attestation-/);
  });

  it("throws NotFoundException when user does not exist on attestation", async () => {
    const repo = makeRepo();
    repo.issueAttestation.mockResolvedValue(null);
    const core = new UsersCore(repo);

    await expect(
      core.issueMockAttestation("did:privy:missing"),
    ).rejects.toThrow(NotFoundException);
  });
});
