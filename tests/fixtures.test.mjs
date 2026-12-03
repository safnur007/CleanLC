import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cases, discrepancyCount, documentPages, documentTypes } from '../src/data.ts';

test('every finding matches the expected and observed values in its linked evidence', () => {
  for (const record of cases) {
    for (const finding of record.findings) {
      const values = finding.sources.map(({ document, field }) => documentPages(record, document)
        .flatMap(({ fields }) => fields)
        .find(({ id }) => id === field)?.value);
      assert.deepEqual(values, [finding.expected, finding.observed], record.id + '/' + finding.id);
    }
  }
});

test('fixtures include critical, review, and clear cases with six distinct sample documents', () => {
  assert.deepEqual(cases.map(({ status }) => status), ['critical', 'review', 'ready']);
  assert.deepEqual(cases.map(discrepancyCount), [6, 1, 0]);
  for (const record of cases) {
    assert.equal(new Set(record.prepared).size, record.prepared.length);
    for (const { id } of documentTypes) assert.ok(documentPages(record, id).length > 0);
  }
});
