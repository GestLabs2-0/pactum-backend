import { BadRequestException, NotFoundException } from "@nestjs/common";

import { UsersCore } from "@/src/usersService/app/usersCore";
import type { User } from "@/src/usersService/entities/user.entity";
import type {
  ForSasAttestation,
  IssuedSasAttestation,
} from "@/src/usersService/ports/drivens/ForSasAttestation";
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

  it("issues an on-chain SAS attestation and persists attestationPda", async () => {
    const repo = makeRepo();
    const sasAttestation: jest.Mocked<ForSasAttestation> = {
      issueSasAttestation: jest.fn(),
    };

    const user = {
      id: "user-uuid-1",
      privyDid: "did:privy:abc",
      walletAddress: "HDAdwQWfT98S4JhyZ6dngceCsvNf9ndnFiuq8AAqhL5X",
      email: null,
      name: null,
      isVerified: false,
      attestation: null,
      userMainAcc: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as User;

    const issued: IssuedSasAttestation = {
      sasProgramId: "22zoJMtdu4tQc2PzL74ZUT7FrwgB1Udec8DdW4yw4BdG",
      credentialPda: "FJun3PokfoqR3a2UppkPL4SoeYrXk5PgF12fDmn8iM8P",
      schemaPda: "FcGCaqkRZebfvogMB5w4x7oFYLmTLJQQ1vEomVxkPSLw",
      attestationPda: "2c21HnjmLWya7FKtPF5YCvyVvzZKUqzjfXDoZ23X9XF2",
      identityPda: "64Xx4oCeDopTEgMy66tFZP6dczZXXGMNcrqWxWfMTtxU",
      documentId: "pactum-kyc-HDAdwQWfT98S4JhyZ6dngceCsvNf9ndnFiuq8AAqhL5X",
      signature: "5sig...",
      alreadyExists: false,
    };

    repo.findByPrivyDid.mockResolvedValue(user);
    sasAttestation.issueSasAttestation.mockResolvedValue(issued);
    repo.issueAttestation.mockResolvedValue({
      ...user,
      isVerified: true,
      attestation: issued.attestationPda,
    });

    const core = new UsersCore(repo, sasAttestation);
    const result = await core.issueSasAttestation("did:privy:abc", {
      kycLevel: 1,
    });

    expect(sasAttestation.issueSasAttestation).toHaveBeenCalledWith({
      walletAddress: user.walletAddress,
      documentId: undefined,
      kycLevel: 1,
      verified: true,
      expiry: undefined,
    });
    expect(repo.issueAttestation).toHaveBeenCalledWith(
      "did:privy:abc",
      issued.attestationPda,
    );
    expect(result).toEqual({
      isVerified: true,
      attestation: issued.attestationPda,
      ...issued,
    });
  });

  it("throws NotFoundException when user does not exist on SAS attestation", async () => {
    const repo = makeRepo();
    const sasAttestation: jest.Mocked<ForSasAttestation> = {
      issueSasAttestation: jest.fn(),
    };
    repo.findByPrivyDid.mockResolvedValue(null);

    const core = new UsersCore(repo, sasAttestation);
    await expect(core.issueSasAttestation("did:privy:missing")).rejects.toThrow(
      NotFoundException,
    );
    expect(sasAttestation.issueSasAttestation).not.toHaveBeenCalled();
  });
});
