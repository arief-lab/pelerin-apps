CREATE TABLE "driver_invite" (
	"id" text PRIMARY KEY NOT NULL,
	"customer_id" text NOT NULL,
	"email" text NOT NULL,
	"token" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "driver_invite_token_unique" UNIQUE("token")
);
--> statement-breakpoint
ALTER TABLE "driver_invite" ADD CONSTRAINT "driver_invite_customer_id_customer_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customer"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "driver_invite_token_idx" ON "driver_invite" USING btree ("token");--> statement-breakpoint
CREATE INDEX "driver_invite_customer_id_idx" ON "driver_invite" USING btree ("customer_id");