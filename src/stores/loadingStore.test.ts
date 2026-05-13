import { describe, it, expect, beforeEach } from 'vitest';
import { useLoadingStore } from './loadingStore';

beforeEach(() => {
  useLoadingStore.setState({ activeRequestsCount: 0, isLoading: false });
});

describe('loadingStore', () => {
  it('starts with no active requests and isLoading false', () => {
    const { activeRequestsCount, isLoading } = useLoadingStore.getState();
    expect(activeRequestsCount).toBe(0);
    expect(isLoading).toBe(false);
  });

  it('sets isLoading true after one increment', () => {
    useLoadingStore.getState().increment();
    const { activeRequestsCount, isLoading } = useLoadingStore.getState();
    expect(activeRequestsCount).toBe(1);
    expect(isLoading).toBe(true);
  });

  it('keeps isLoading true when one of two requests completes', () => {
    const { increment, decrement } = useLoadingStore.getState();
    increment();
    increment();
    decrement();
    const { activeRequestsCount, isLoading } = useLoadingStore.getState();
    expect(activeRequestsCount).toBe(1);
    expect(isLoading).toBe(true);
  });

  it('sets isLoading false when all requests complete', () => {
    const { increment, decrement } = useLoadingStore.getState();
    increment();
    increment();
    decrement();
    decrement();
    const { activeRequestsCount, isLoading } = useLoadingStore.getState();
    expect(activeRequestsCount).toBe(0);
    expect(isLoading).toBe(false);
  });

  it('does not go below zero on extra decrement', () => {
    useLoadingStore.getState().decrement();
    const { activeRequestsCount, isLoading } = useLoadingStore.getState();
    expect(activeRequestsCount).toBe(0);
    expect(isLoading).toBe(false);
  });
});
