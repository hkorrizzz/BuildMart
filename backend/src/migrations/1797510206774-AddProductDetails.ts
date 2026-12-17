import { MigrationInterface, QueryRunner } from "typeorm";

export class AddProductDetails1797510206774 implements MigrationInterface {
    name = 'AddProductDetails1797510206774'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "products" ADD "category" character varying NOT NULL DEFAULT ''`);
        await queryRunner.query(`ALTER TABLE "products" ADD "features" jsonb NOT NULL DEFAULT '{}'`);
        await queryRunner.query(`ALTER TABLE "products" ADD "specifications" jsonb NOT NULL DEFAULT '[]'`);
        await queryRunner.query(`ALTER TABLE "products" ADD "related_product_ids" jsonb NOT NULL DEFAULT '[]'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "related_product_ids"`);
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "specifications"`);
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "features"`);
        await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "category"`);
    }

}
