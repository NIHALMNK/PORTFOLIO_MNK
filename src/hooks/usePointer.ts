'use client';

import { useEffect } from 'react';
import { pointer, subscribePointer } from '@/lib/pointer';

/** Ensures the global pointer listener is attached; returns the live store. */
export function usePointer() {
  useEffect(() => subscribePointer(), []);
  return pointer;
}
