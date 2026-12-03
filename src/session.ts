import { createContext, useContext, useState } from 'react';
import { cases, documentTypes, sampleFilename, type DocId, type ExportCase } from './data';

export type Decision = 'pending' | 'accepted' | 'rejected';
export type Review = { decision: Decision; note: string; reviewed: boolean };
export const initialReview: Review = { decision: 'pending', note: '', reviewed: false };
export const decisionLabels: Record<Decision, string> = {
  pending: 'Decision pending',
  accepted: 'Accepted for review',
  rejected: 'Suggestion rejected',
};

type Files = Partial<Record<DocId, string>>;
type AuditResults = Record<string, Record<string, Review>>;
const startingFiles = Object.fromEntries(cases.map((record) => [
  record.id,
  Object.fromEntries(record.prepared.map((id) => [id, sampleFilename(id, record)])),
])) as Record<string, Files>;

export function useDemoState() {
  const [files, setFiles] = useState(startingFiles);
  const [results, setResults] = useState<AuditResults>({});
  const [lastAudit, setLastAudit] = useState<ExportCase | null>(null);

  return {
    files,
    results,
    lastAudit,
    setFile(record: ExportCase, id: DocId, name?: string) {
      setFiles((previous) => ({ ...previous, [record.id]: { ...previous[record.id], [id]: name } }));
    },
    loadSample(record: ExportCase) {
      setFiles((previous) => ({
        ...previous, [record.id]: Object.fromEntries(documentTypes.map(({ id }) => [id, sampleFilename(id, record)])),
      }));
    },
    runAudit(record: ExportCase) {
      setLastAudit(record);
    },
    updateReview(record: ExportCase, id: string, change: Partial<Review>) {
      setResults((previous) => ({
        ...previous,
        [record.id]: {
          ...previous[record.id],
          [id]: { ...initialReview, ...previous[record.id]?.[id], ...change },
        },
      }));
    },
    reset() {
      setFiles(startingFiles);
      setResults({});
      setLastAudit(null);
    },
  };
}

export const DemoContext = createContext<ReturnType<typeof useDemoState> | null>(null);

export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error('Demo controls must be rendered in the workspace.');
  return context;
}
