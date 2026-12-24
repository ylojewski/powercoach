ALTER TABLE "athletes" ADD COLUMN "slug" text;--> statement-breakpoint
CREATE FUNCTION public.athlete_slug_part(value text, fallback text)
RETURNS text LANGUAGE sql IMMUTABLE STRICT
RETURN coalesce(nullif(btrim(regexp_replace(
	lower(regexp_replace(normalize(value, NFD) COLLATE "C", U&'[\0300-\036F]', '', 'g')),
	'[^a-z0-9]+', '-', 'g'
), '-'), ''), fallback);
--> statement-breakpoint
CREATE FUNCTION public.athlete_slug(first_name text, last_name text, id integer)
RETURNS text LANGUAGE sql IMMUTABLE STRICT
RETURN public.athlete_slug_part(first_name, 'prenom') || '-' ||
	public.athlete_slug_part(last_name, 'nom') || '-' || id::text;
--> statement-breakpoint
UPDATE "athletes" SET "slug" = public.athlete_slug("first_name", "last_name", "id");--> statement-breakpoint
ALTER TABLE "athletes" ALTER COLUMN "slug" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "athletes" ADD CONSTRAINT "athletes_slug_id_check" CHECK ("athletes"."slug" COLLATE "C" ~ ('^[a-z0-9]+(-[a-z0-9]+)+-' || "athletes"."id"::text || '$'));
--> statement-breakpoint
CREATE FUNCTION public.protect_athlete_slug()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
	IF TG_OP = 'INSERT' THEN
		NEW.slug := public.athlete_slug(NEW.first_name, NEW.last_name, NEW.id);
	ELSIF NEW.slug IS DISTINCT FROM OLD.slug THEN
		RAISE EXCEPTION 'Cannot change an athlete slug' USING ERRCODE = 'check_violation';
	END IF;
	RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER "athletes_protect_slug"
BEFORE INSERT OR UPDATE ON "athletes"
FOR EACH ROW EXECUTE FUNCTION public.protect_athlete_slug();
