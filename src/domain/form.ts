export type FieldErrors = Record<string, string>;

export type FormState =
  | {
      ok?: boolean;
      message?: string;
      fields?: FieldErrors;
      values?: Record<string, string>;

      retryAfter?: number;
    }
  | undefined;
