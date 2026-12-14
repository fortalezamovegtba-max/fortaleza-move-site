import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const migration = readFileSync(
  new URL('../../supabase/migrations/20261214010000_site_tables_least_privilege.sql', import.meta.url),
  'utf8'
);

const tables = [
  'site_fotos',
  'site_itens',
  'site_posts',
  'site_settings',
  'site_texts',
];

test('migração restringe exatamente as tabelas de conteúdo do site', () => {
  for (const table of tables) {
    assert.match(migration, new RegExp('public\\.' + table + '\\b'));
  }
  assert.equal((migration.match(/public\\./g) || []).length, 15);
});

test('papel anon mantém somente leitura nas tabelas protegidas', () => {
  assert.match(migration, /REVOKE ALL PRIVILEGES[\\s\\S]*FROM anon, authenticated;/);
  assert.match(migration, /GRANT SELECT ON TABLE[\\s\\S]*TO anon, authenticated;/);
  assert.doesNotMatch(migration, /GRANT[\\s\\S]*TO anon[^;]*\\b(?:INSERT|UPDATE|DELETE|TRUNCATE)\\b/i);
});

test('usuários autenticados mantêm operações do painel, sem TRUNCATE', () => {
  assert.match(migration, /GRANT INSERT, UPDATE, DELETE ON TABLE[\\s\\S]*TO authenticated;/);
  assert.doesNotMatch(migration, /GRANT[\\s\\S]*\\bTRUNCATE\\b/i);
});

test('migração não altera privilégios globais ou tabelas de outros sistemas', () => {
  assert.doesNotMatch(migration, /ALTER DEFAULT PRIVILEGES/i);
  assert.doesNotMatch(migration, /cofre\\.|site_leads|crm_/i);
});
