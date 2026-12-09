-- Тригер: при кожному UPDATE рецепта автоматично оновлює поле "updatedAt".
-- Гарантує правильну дату зміни навіть тоді, коли запис змінюється напряму в базі, а не через Prisma.

-- CreateFunction
CREATE OR REPLACE FUNCTION "set_recipe_updated_at"()
RETURNS TRIGGER AS $$
BEGIN
  NEW."updatedAt" := CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- CreateTrigger
CREATE TRIGGER "recipe_set_updated_at"
BEFORE UPDATE ON "Recipe"
FOR EACH ROW
EXECUTE FUNCTION "set_recipe_updated_at"();
