import type { MigrationInterface, QueryRunner } from "typeorm";

export class CoreSchema1795910753121 implements MigrationInterface {
  name = "CoreSchema1795910753121";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "privy_did" character varying(128) NOT NULL, "email" character varying(255), "name" character varying(120), "wallet_address" character varying(44) NOT NULL, "is_verified" boolean NOT NULL DEFAULT false, "attestation" character varying(128), "user_main_acc" character varying(44), CONSTRAINT "UQ_a3d80ec5382112984f3ab7cb209" UNIQUE ("privy_did"), CONSTRAINT "UQ_196ef3e52525d3cd9e203bdb1de" UNIQUE ("wallet_address"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "marketplaces" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "market_id" bigint NOT NULL, "pda" character varying(44) NOT NULL, "name" character varying(30) NOT NULL, "committee" character varying(44) NOT NULL, "dispute_mode" character varying(24) NOT NULL, "integrator_policy" character varying(24) NOT NULL, "client_requires_kyc" boolean NOT NULL DEFAULT false, "min_jury_fee" bigint NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_78678f438166c3ffabf45e39406" UNIQUE ("market_id"), CONSTRAINT "UQ_67a014c1e3f1c0827f4e7b421a3" UNIQUE ("pda"), CONSTRAINT "PK_e4d5b8aa6ae255c4ce370792f79" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "marketplace_clients" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "user_id" uuid, "marketplace_id" uuid NOT NULL, "pda" character varying(44) NOT NULL, "authority" character varying(44) NOT NULL, "completed_agreements" integer NOT NULL DEFAULT '0', "cancelled_agreements" integer NOT NULL DEFAULT '0', "disputes_won" integer NOT NULL DEFAULT '0', "disputes_lost" integer NOT NULL DEFAULT '0', "total_reviews" integer NOT NULL DEFAULT '0', "total_score" integer NOT NULL DEFAULT '0', "is_banned" boolean NOT NULL DEFAULT false, CONSTRAINT "UQ_27a0310d4fa0497aa96ffcfa5dd" UNIQUE ("pda"), CONSTRAINT "PK_3a80527e9ea9067dfa00f1a1030" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_08774780ee63b8b541c85e4969" ON "marketplace_clients" ("marketplace_id", "authority") `,
    );
    await queryRunner.query(
      `CREATE TABLE "marketplace_providers" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "user_id" uuid, "marketplace_id" uuid NOT NULL, "pda" character varying(44) NOT NULL, "authority" character varying(44) NOT NULL, "offer_count" integer NOT NULL DEFAULT '0', "completed_agreements" integer NOT NULL DEFAULT '0', "cancelled_agreements" integer NOT NULL DEFAULT '0', "disputes_won" integer NOT NULL DEFAULT '0', "disputes_lost" integer NOT NULL DEFAULT '0', "total_reviews" integer NOT NULL DEFAULT '0', "total_score" integer NOT NULL DEFAULT '0', "is_banned" boolean NOT NULL DEFAULT false, CONSTRAINT "UQ_6e8d3e8d0db1b5fd695921f52aa" UNIQUE ("pda"), CONSTRAINT "PK_ea211dea9b14de6ce7f7ed403a1" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_f911c3eaba73869b4515b62d0d" ON "marketplace_providers" ("marketplace_id", "authority") `,
    );
    await queryRunner.query(
      `CREATE TABLE "offers" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "marketplace_provider_id" uuid, "marketplace_id" uuid, "offer_id" integer, "pda" character varying(44), "pricing_type" character varying(16) NOT NULL, "base_price" bigint NOT NULL, "provider_bond" bigint NOT NULL DEFAULT '0', "required_client_bond" bigint NOT NULL DEFAULT '0', "approval_window_secs" bigint NOT NULL, "jury_fee" bigint NOT NULL DEFAULT '0', "metadata" jsonb NOT NULL, "status" character varying(16) NOT NULL DEFAULT 'Draft', CONSTRAINT "UQ_6b3443ea62706a2d8a1c09d11c1" UNIQUE ("pda"), CONSTRAINT "PK_4c88e956195bba85977da21b8f4" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "agreements" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "offer_id" uuid NOT NULL, "marketplace_client_id" uuid NOT NULL, "marketplace_provider_id" uuid NOT NULL, "pda" character varying(44) NOT NULL, "vault_pda" character varying(44), "nonce" bigint NOT NULL, "total_amount" bigint NOT NULL, "provider_bond" bigint NOT NULL DEFAULT '0', "client_bond" bigint NOT NULL DEFAULT '0', "released_amount" bigint NOT NULL DEFAULT '0', "status" character varying(16) NOT NULL, "deliverable_hash" character varying(64), "deliverable_note" jsonb, "client_reviewed" boolean NOT NULL DEFAULT false, "provider_reviewed" boolean NOT NULL DEFAULT false, CONSTRAINT "UQ_98c38b2f3ef29d40fca3ef94725" UNIQUE ("pda"), CONSTRAINT "UQ_fc59535d7c677da585fd1c6b42f" UNIQUE ("vault_pda"), CONSTRAINT "PK_01532f6c999d44c776e3d1fa4c8" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "client_reviews" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "marketplace_client_id" uuid NOT NULL, "agreement_id" uuid NOT NULL, "reviewer_wallet" character varying(44) NOT NULL, "rating" integer NOT NULL, "comment" text NOT NULL, CONSTRAINT "PK_3abbbb3db496435c053e20e3a44" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "provider_reviews" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "marketplace_provider_id" uuid NOT NULL, "agreement_id" uuid NOT NULL, "reviewer_wallet" character varying(44) NOT NULL, "rating" integer NOT NULL, "comment" text NOT NULL, CONSTRAINT "PK_d61b668c24910d63eb0ccffc90d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "marketplace_integrators" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "user_id" uuid, "marketplace_id" uuid NOT NULL, "pda" character varying(44) NOT NULL, "authority" character varying(44) NOT NULL, "default_fee_bps" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, "is_banned" boolean NOT NULL DEFAULT false, CONSTRAINT "UQ_0f32ee4ee548d9a3260be8b2931" UNIQUE ("pda"), CONSTRAINT "PK_0be2c5b1ba126130c5877f69279" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "marketplace_arbiters" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "user_id" uuid, "marketplace_id" uuid NOT NULL, "pda" character varying(44) NOT NULL, "authority" character varying(44) NOT NULL, "arbiter_fee" bigint NOT NULL DEFAULT '0', "sla_secs" bigint NOT NULL DEFAULT '0', "staked_amount" bigint NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_fdea894575304b8e198ab334de2" UNIQUE ("pda"), CONSTRAINT "PK_db3fd287330fe259379ab6363d0" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "indexed_events" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "signature" character varying(88) NOT NULL, "event_index" integer NOT NULL, "program_id" character varying(44) NOT NULL, "event_name" character varying(64) NOT NULL, "slot" bigint NOT NULL, "payload" jsonb NOT NULL, "processed_at" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "PK_efed6f796c0f8591da1d7b02573" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_1f4dcde542d1c7e69f63fe411f" ON "indexed_events" ("signature", "event_index") `,
    );
    await queryRunner.query(
      `CREATE TABLE "marketplace_judges" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "user_id" uuid, "marketplace_id" uuid NOT NULL, "pda" character varying(44) NOT NULL, "authority" character varying(44) NOT NULL, "staked_amount" bigint NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_1d151e9d6a9d2bf0327a73e81fb" UNIQUE ("pda"), CONSTRAINT "PK_cb8e1765b1039fe54df9780f749" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "date_range_agreements" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "marketplace_id" uuid NOT NULL, "offer_id" uuid NOT NULL, "marketplace_client_id" uuid NOT NULL, "marketplace_provider_id" uuid NOT NULL, "pda" character varying(44) NOT NULL, "vault_pda" character varying(44), "check_in" bigint NOT NULL, "check_out" bigint NOT NULL, "total_amount" bigint NOT NULL, "provider_bond" bigint NOT NULL DEFAULT '0', "client_bond" bigint NOT NULL DEFAULT '0', "cancellation_policy" jsonb, "provider_cancellation_penalty_pct" smallint NOT NULL DEFAULT '0', "status" character varying(16) NOT NULL, "client_reviewed" boolean NOT NULL DEFAULT false, "provider_reviewed" boolean NOT NULL DEFAULT false, CONSTRAINT "UQ_a2debdb5e3c866d462b827943ba" UNIQUE ("pda"), CONSTRAINT "UQ_d2032a8b0df06a74a71002fa5df" UNIQUE ("vault_pda"), CONSTRAINT "PK_8030681f8b730e69299fa81dad8" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "disputes" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "agreement_id" uuid, "date_range_agreement_id" uuid, "pda" character varying(44) NOT NULL, "mode" character varying(24) NOT NULL, "status" character varying(24) NOT NULL DEFAULT 'Open', "initiator_wallet" character varying(44) NOT NULL, "reason" text NOT NULL, CONSTRAINT "UQ_6690d4f632a7a69718ec70d742c" UNIQUE ("pda"), CONSTRAINT "PK_3c97580d01c1a4b0b345c42a107" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "conversations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "dispute_id" uuid NOT NULL, CONSTRAINT "PK_ee34f4f7ced4ec8681f26bf04ef" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "messages" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "conversation_id" uuid NOT NULL, "dispute_id" uuid NOT NULL, "sender_wallet" character varying(44) NOT NULL, "body" text NOT NULL, CONSTRAINT "PK_18325f38ae6de43878487eff986" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "marketplace_clients" ADD CONSTRAINT "FK_707aa58dd8c8e6d01153dcb6f0b" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "marketplace_clients" ADD CONSTRAINT "FK_77ece20640852f0c60e0989ed15" FOREIGN KEY ("marketplace_id") REFERENCES "marketplaces"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "marketplace_providers" ADD CONSTRAINT "FK_12d7380d997dc36b3eaa009eb08" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "marketplace_providers" ADD CONSTRAINT "FK_7d8ad936bdfb4a0eac545afc929" FOREIGN KEY ("marketplace_id") REFERENCES "marketplaces"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "offers" ADD CONSTRAINT "FK_4ff49536a8330d9b3384a8a6320" FOREIGN KEY ("marketplace_provider_id") REFERENCES "marketplace_providers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "offers" ADD CONSTRAINT "FK_7a173fa10e009e8126e7beda46c" FOREIGN KEY ("marketplace_id") REFERENCES "marketplaces"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "agreements" ADD CONSTRAINT "FK_9e72a706f6ee5c1cd2e1d05a5fd" FOREIGN KEY ("offer_id") REFERENCES "offers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "agreements" ADD CONSTRAINT "FK_e8947d3ddc833eb76d50fa9b3f9" FOREIGN KEY ("marketplace_client_id") REFERENCES "marketplace_clients"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "agreements" ADD CONSTRAINT "FK_10f51fc379280dafc71b4630645" FOREIGN KEY ("marketplace_provider_id") REFERENCES "marketplace_providers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "client_reviews" ADD CONSTRAINT "FK_58113d707e8c808f7b8dc0cf410" FOREIGN KEY ("marketplace_client_id") REFERENCES "marketplace_clients"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "client_reviews" ADD CONSTRAINT "FK_d10669564ef8d85d64c8c8b9c53" FOREIGN KEY ("agreement_id") REFERENCES "agreements"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "provider_reviews" ADD CONSTRAINT "FK_2079325ee7be49626d618315250" FOREIGN KEY ("marketplace_provider_id") REFERENCES "marketplace_providers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "provider_reviews" ADD CONSTRAINT "FK_2036dbd56ce35497e1a0842407d" FOREIGN KEY ("agreement_id") REFERENCES "agreements"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "marketplace_integrators" ADD CONSTRAINT "FK_11c977bbe9a901b8433e49c74ae" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "marketplace_integrators" ADD CONSTRAINT "FK_ba1152865ee3a46a703ca3ca54a" FOREIGN KEY ("marketplace_id") REFERENCES "marketplaces"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "marketplace_arbiters" ADD CONSTRAINT "FK_64788d6b6bd0a5dac93a5325b45" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "marketplace_arbiters" ADD CONSTRAINT "FK_f375869a626e024653480051dd1" FOREIGN KEY ("marketplace_id") REFERENCES "marketplaces"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "marketplace_judges" ADD CONSTRAINT "FK_2f49008dcc3a27bbfa1795a5354" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "marketplace_judges" ADD CONSTRAINT "FK_0530934f030e24cb5708e574bc1" FOREIGN KEY ("marketplace_id") REFERENCES "marketplaces"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "date_range_agreements" ADD CONSTRAINT "FK_585f614fea0cb5c5b167a3224f8" FOREIGN KEY ("marketplace_id") REFERENCES "marketplaces"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "date_range_agreements" ADD CONSTRAINT "FK_cf77c90528fa694003db710412f" FOREIGN KEY ("offer_id") REFERENCES "offers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "date_range_agreements" ADD CONSTRAINT "FK_38ba644fe1a8a7aa23bf7969089" FOREIGN KEY ("marketplace_client_id") REFERENCES "marketplace_clients"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "date_range_agreements" ADD CONSTRAINT "FK_02bc6ac9ee2a7d944eb0ceeed25" FOREIGN KEY ("marketplace_provider_id") REFERENCES "marketplace_providers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "disputes" ADD CONSTRAINT "FK_88ee5cde660b017bc762140624f" FOREIGN KEY ("agreement_id") REFERENCES "agreements"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "disputes" ADD CONSTRAINT "FK_2632cc569c2fb2034be00b27bd3" FOREIGN KEY ("date_range_agreement_id") REFERENCES "date_range_agreements"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "conversations" ADD CONSTRAINT "FK_3781474812aee296f9a75e80bbb" FOREIGN KEY ("dispute_id") REFERENCES "disputes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "messages" ADD CONSTRAINT "FK_3bc55a7c3f9ed54b520bb5cfe23" FOREIGN KEY ("conversation_id") REFERENCES "conversations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "messages" ADD CONSTRAINT "FK_5ba51b097cfe1be15fa784d1d5c" FOREIGN KEY ("dispute_id") REFERENCES "disputes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "messages" DROP CONSTRAINT "FK_5ba51b097cfe1be15fa784d1d5c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "messages" DROP CONSTRAINT "FK_3bc55a7c3f9ed54b520bb5cfe23"`,
    );
    await queryRunner.query(
      `ALTER TABLE "conversations" DROP CONSTRAINT "FK_3781474812aee296f9a75e80bbb"`,
    );
    await queryRunner.query(
      `ALTER TABLE "disputes" DROP CONSTRAINT "FK_2632cc569c2fb2034be00b27bd3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "disputes" DROP CONSTRAINT "FK_88ee5cde660b017bc762140624f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "date_range_agreements" DROP CONSTRAINT "FK_02bc6ac9ee2a7d944eb0ceeed25"`,
    );
    await queryRunner.query(
      `ALTER TABLE "date_range_agreements" DROP CONSTRAINT "FK_38ba644fe1a8a7aa23bf7969089"`,
    );
    await queryRunner.query(
      `ALTER TABLE "date_range_agreements" DROP CONSTRAINT "FK_cf77c90528fa694003db710412f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "date_range_agreements" DROP CONSTRAINT "FK_585f614fea0cb5c5b167a3224f8"`,
    );
    await queryRunner.query(
      `ALTER TABLE "marketplace_judges" DROP CONSTRAINT "FK_0530934f030e24cb5708e574bc1"`,
    );
    await queryRunner.query(
      `ALTER TABLE "marketplace_judges" DROP CONSTRAINT "FK_2f49008dcc3a27bbfa1795a5354"`,
    );
    await queryRunner.query(
      `ALTER TABLE "marketplace_arbiters" DROP CONSTRAINT "FK_f375869a626e024653480051dd1"`,
    );
    await queryRunner.query(
      `ALTER TABLE "marketplace_arbiters" DROP CONSTRAINT "FK_64788d6b6bd0a5dac93a5325b45"`,
    );
    await queryRunner.query(
      `ALTER TABLE "marketplace_integrators" DROP CONSTRAINT "FK_ba1152865ee3a46a703ca3ca54a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "marketplace_integrators" DROP CONSTRAINT "FK_11c977bbe9a901b8433e49c74ae"`,
    );
    await queryRunner.query(
      `ALTER TABLE "provider_reviews" DROP CONSTRAINT "FK_2036dbd56ce35497e1a0842407d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "provider_reviews" DROP CONSTRAINT "FK_2079325ee7be49626d618315250"`,
    );
    await queryRunner.query(
      `ALTER TABLE "client_reviews" DROP CONSTRAINT "FK_d10669564ef8d85d64c8c8b9c53"`,
    );
    await queryRunner.query(
      `ALTER TABLE "client_reviews" DROP CONSTRAINT "FK_58113d707e8c808f7b8dc0cf410"`,
    );
    await queryRunner.query(
      `ALTER TABLE "agreements" DROP CONSTRAINT "FK_10f51fc379280dafc71b4630645"`,
    );
    await queryRunner.query(
      `ALTER TABLE "agreements" DROP CONSTRAINT "FK_e8947d3ddc833eb76d50fa9b3f9"`,
    );
    await queryRunner.query(
      `ALTER TABLE "agreements" DROP CONSTRAINT "FK_9e72a706f6ee5c1cd2e1d05a5fd"`,
    );
    await queryRunner.query(
      `ALTER TABLE "offers" DROP CONSTRAINT "FK_7a173fa10e009e8126e7beda46c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "offers" DROP CONSTRAINT "FK_4ff49536a8330d9b3384a8a6320"`,
    );
    await queryRunner.query(
      `ALTER TABLE "marketplace_providers" DROP CONSTRAINT "FK_7d8ad936bdfb4a0eac545afc929"`,
    );
    await queryRunner.query(
      `ALTER TABLE "marketplace_providers" DROP CONSTRAINT "FK_12d7380d997dc36b3eaa009eb08"`,
    );
    await queryRunner.query(
      `ALTER TABLE "marketplace_clients" DROP CONSTRAINT "FK_77ece20640852f0c60e0989ed15"`,
    );
    await queryRunner.query(
      `ALTER TABLE "marketplace_clients" DROP CONSTRAINT "FK_707aa58dd8c8e6d01153dcb6f0b"`,
    );
    await queryRunner.query(`DROP TABLE "messages"`);
    await queryRunner.query(`DROP TABLE "conversations"`);
    await queryRunner.query(`DROP TABLE "disputes"`);
    await queryRunner.query(`DROP TABLE "date_range_agreements"`);
    await queryRunner.query(`DROP TABLE "marketplace_judges"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_1f4dcde542d1c7e69f63fe411f"`,
    );
    await queryRunner.query(`DROP TABLE "indexed_events"`);
    await queryRunner.query(`DROP TABLE "marketplace_arbiters"`);
    await queryRunner.query(`DROP TABLE "marketplace_integrators"`);
    await queryRunner.query(`DROP TABLE "provider_reviews"`);
    await queryRunner.query(`DROP TABLE "client_reviews"`);
    await queryRunner.query(`DROP TABLE "agreements"`);
    await queryRunner.query(`DROP TABLE "offers"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_f911c3eaba73869b4515b62d0d"`,
    );
    await queryRunner.query(`DROP TABLE "marketplace_providers"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_08774780ee63b8b541c85e4969"`,
    );
    await queryRunner.query(`DROP TABLE "marketplace_clients"`);
    await queryRunner.query(`DROP TABLE "marketplaces"`);
    await queryRunner.query(`DROP TABLE "users"`);
  }
}
