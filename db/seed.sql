-- 手元の D1 に入れるサンプルデータ（npm run db:seed:local）
-- 何度流しても同じ状態になるよう、先に消してから入れる
DELETE FROM items;
INSERT INTO items (name, quantity) VALUES
  ('サンプル A', 10),
  ('サンプル B', 0),
  ('サンプル C', 250);
