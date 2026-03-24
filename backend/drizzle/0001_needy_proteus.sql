ALTER TABLE "reservations" ADD COLUMN "id_document_type" varchar(50);--> statement-breakpoint
ALTER TABLE "reservations" ADD COLUMN "id_document_number" varchar(255);--> statement-breakpoint
ALTER TABLE "reservations" ADD COLUMN "id_document_url" text;--> statement-breakpoint
ALTER TABLE "reservations" ADD COLUMN "id_document_public_id" text;--> statement-breakpoint
ALTER TABLE "reservations" ADD COLUMN "id_document_mime" varchar(120);