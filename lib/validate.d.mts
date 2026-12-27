export interface Result {
  raw: string;
  value: string;
  line: number;
  kind: string;
  errors: string[];
  warnings: string[];
  fields: Record<string, string> | null;
  status: string;
  normalized: boolean;
  duplicate: number | null;
}
export function validate(raw: string, line: number, year?: number): Result;
export function checkBatch(input: string, year?: number): Result[];
export const states: Record<string, string>;
export const types: Record<string, string>;
