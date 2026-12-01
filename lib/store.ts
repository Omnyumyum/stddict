'use client';

import { useCallback, useEffect, useSyncExternalStore } from 'react';
import {
  cloneSeedTerms,
  cloneSeedWords,
  SEED_TERMS,
  SEED_VERSION,
  SEED_WORDS,
} from './seed';
import type { LastDiagnosis, StdTerm, StdWord } from './types';

const STORAGE_KEYS = {
  words: 'stddict:words',
  terms: 'stddict:terms',
  lastDiagnosis: 'stddict:lastDiagnosis',
  version: 'stddict:version',
} as const;

let wordsCache: StdWord[] = SEED_WORDS;
let termsCache: StdTerm[] = SEED_TERMS;
let lastDiagnosisCache: LastDiagnosis | null = null;
let hydrated = false;

const listeners = new Set<() => void>();

function notify(): void {
  for (const listener of listeners) {
    listener();
  }
}

function handleStorageEvent(event: StorageEvent): void {
  if (
    event.key === null ||
    event.key === STORAGE_KEYS.words ||
    event.key === STORAGE_KEYS.terms ||
    event.key === STORAGE_KEYS.lastDiagnosis ||
    event.key === STORAGE_KEYS.version
  ) {
    hydrated = false;
    hydrateFromStorage();
  }
}

function subscribe(listener: () => void): () => void {
  const wasEmpty = listeners.size === 0;
  listeners.add(listener);
  if (wasEmpty && typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorageEvent);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorageEvent);
    }
  };
}

function safeGetItem(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetItem(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}

function safeRemoveItem(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors gracefully.
  }
}

function parseArray<T>(raw: string | null): T[] | null {
  if (raw === null) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : null;
  } catch {
    return null;
  }
}

function parseLastDiagnosis(raw: string | null): LastDiagnosis | null {
  if (raw === null) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === 'object' &&
      'rows' in parsed &&
      Array.isArray((parsed as LastDiagnosis).rows)
    ) {
      return parsed as LastDiagnosis;
    }
    return null;
  } catch {
    return null;
  }
}

function generateId(prefix: string): string {
  if (
    typeof globalThis !== 'undefined' &&
    globalThis.crypto &&
    typeof globalThis.crypto.randomUUID === 'function'
  ) {
    return `${prefix}-${globalThis.crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function hydrateFromStorage(): void {
  if (typeof window === 'undefined' || hydrated) return;
  hydrated = true;

  const storedVersion = safeGetItem(STORAGE_KEYS.version);
  const storedWords = parseArray<StdWord>(safeGetItem(STORAGE_KEYS.words));
  const storedTerms = parseArray<StdTerm>(safeGetItem(STORAGE_KEYS.terms));

  let nextWords: StdWord[];
  let nextTerms: StdTerm[];

  if (storedVersion !== SEED_VERSION || storedWords === null || storedTerms === null) {
    nextWords = storedWords ?? cloneSeedWords();
    nextTerms = storedTerms ?? cloneSeedTerms();
    if (storedVersion !== SEED_VERSION && storedWords === null && storedTerms === null) {
      nextWords = cloneSeedWords();
      nextTerms = cloneSeedTerms();
    }
    safeSetItem(STORAGE_KEYS.words, JSON.stringify(nextWords));
    safeSetItem(STORAGE_KEYS.terms, JSON.stringify(nextTerms));
    safeSetItem(STORAGE_KEYS.version, SEED_VERSION);
  } else {
    nextWords = storedWords;
    nextTerms = storedTerms;
  }

  const nextDiagnosis = parseLastDiagnosis(safeGetItem(STORAGE_KEYS.lastDiagnosis));

  wordsCache = nextWords;
  termsCache = nextTerms;
  lastDiagnosisCache = nextDiagnosis;
  notify();
}

const getWordsSnapshot = (): StdWord[] => wordsCache;
const getWordsServerSnapshot = (): StdWord[] => SEED_WORDS;

const getTermsSnapshot = (): StdTerm[] => termsCache;
const getTermsServerSnapshot = (): StdTerm[] => SEED_TERMS;

const getLastDiagnosisSnapshot = (): LastDiagnosis | null => lastDiagnosisCache;
const getLastDiagnosisServerSnapshot = (): LastDiagnosis | null => null;

export function useWords(): {
  words: StdWord[];
  add: (word: Omit<StdWord, 'id'> & { id?: string }) => StdWord;
  update: (id: string, patch: Partial<Omit<StdWord, 'id'>>) => void;
  remove: (id: string) => void;
} {
  const words = useSyncExternalStore(
    subscribe,
    getWordsSnapshot,
    getWordsServerSnapshot
  );

  useEffect(() => {
    hydrateFromStorage();
  }, []);

  const add = useCallback(
    (word: Omit<StdWord, 'id'> & { id?: string }): StdWord => {
      hydrateFromStorage();
      const created: StdWord = {
        ...word,
        id: word.id ?? generateId('w'),
        forbidden: [...word.forbidden],
      };
      const next = [...wordsCache, created];
      wordsCache = next;
      safeSetItem(STORAGE_KEYS.words, JSON.stringify(next));
      safeSetItem(STORAGE_KEYS.version, SEED_VERSION);
      notify();
      return created;
    },
    []
  );

  const update = useCallback(
    (id: string, patch: Partial<Omit<StdWord, 'id'>>): void => {
      hydrateFromStorage();
      const next = wordsCache.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          ...patch,
          forbidden: patch.forbidden ? [...patch.forbidden] : item.forbidden,
        };
      });
      wordsCache = next;
      safeSetItem(STORAGE_KEYS.words, JSON.stringify(next));
      notify();
    },
    []
  );

  const remove = useCallback((id: string): void => {
    hydrateFromStorage();
    const next = wordsCache.filter((item) => item.id !== id);
    wordsCache = next;
    safeSetItem(STORAGE_KEYS.words, JSON.stringify(next));
    notify();
  }, []);

  return { words, add, update, remove };
}

export function useTerms(): {
  terms: StdTerm[];
  add: (
    term: Omit<StdTerm, 'id' | 'createdAt'> & { id?: string; createdAt?: string }
  ) => StdTerm;
  update: (id: string, patch: Partial<Omit<StdTerm, 'id'>>) => void;
  remove: (id: string) => void;
} {
  const terms = useSyncExternalStore(
    subscribe,
    getTermsSnapshot,
    getTermsServerSnapshot
  );

  useEffect(() => {
    hydrateFromStorage();
  }, []);

  const add = useCallback(
    (
      term: Omit<StdTerm, 'id' | 'createdAt'> & {
        id?: string;
        createdAt?: string;
      }
    ): StdTerm => {
      hydrateFromStorage();
      const created: StdTerm = {
        ...term,
        id: term.id ?? generateId('t'),
        wordIds: [...term.wordIds],
        createdAt: term.createdAt ?? new Date().toISOString(),
      };
      const next = [...termsCache, created];
      termsCache = next;
      safeSetItem(STORAGE_KEYS.terms, JSON.stringify(next));
      safeSetItem(STORAGE_KEYS.version, SEED_VERSION);
      notify();
      return created;
    },
    []
  );

  const update = useCallback(
    (id: string, patch: Partial<Omit<StdTerm, 'id'>>): void => {
      hydrateFromStorage();
      const next = termsCache.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          ...patch,
          wordIds: patch.wordIds ? [...patch.wordIds] : item.wordIds,
        };
      });
      termsCache = next;
      safeSetItem(STORAGE_KEYS.terms, JSON.stringify(next));
      notify();
    },
    []
  );

  const remove = useCallback((id: string): void => {
    hydrateFromStorage();
    const next = termsCache.filter((item) => item.id !== id);
    termsCache = next;
    safeSetItem(STORAGE_KEYS.terms, JSON.stringify(next));
    notify();
  }, []);

  return { terms, add, update, remove };
}

export function useLastDiagnosis(): {
  last: LastDiagnosis | null;
  save: (d: LastDiagnosis) => void;
} {
  const last = useSyncExternalStore(
    subscribe,
    getLastDiagnosisSnapshot,
    getLastDiagnosisServerSnapshot
  );

  useEffect(() => {
    hydrateFromStorage();
  }, []);

  const save = useCallback((d: LastDiagnosis): void => {
    hydrateFromStorage();
    lastDiagnosisCache = d;
    safeSetItem(STORAGE_KEYS.lastDiagnosis, JSON.stringify(d));
    notify();
  }, []);

  return { last, save };
}

export function resetToSeed(): void {
  const freshWords = cloneSeedWords();
  const freshTerms = cloneSeedTerms();
  wordsCache = freshWords;
  termsCache = freshTerms;
  lastDiagnosisCache = null;
  hydrated = true;

  safeSetItem(STORAGE_KEYS.words, JSON.stringify(freshWords));
  safeSetItem(STORAGE_KEYS.terms, JSON.stringify(freshTerms));
  safeSetItem(STORAGE_KEYS.version, SEED_VERSION);
  safeRemoveItem(STORAGE_KEYS.lastDiagnosis);
  notify();
}
