CREATE SEQUENCE IF NOT EXISTS product_item_number_seq;

SELECT setval(
  'product_item_number_seq',
  GREATEST(
    COALESCE(
      (SELECT MAX(CAST(split_part("itemNumber", '-', 2) AS BIGINT))
       FROM "Product"),
      0
    ) + 1,
    1
  ),
  false
);
