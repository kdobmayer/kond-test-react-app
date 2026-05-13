import { create } from 'zustand';

interface LoadingState {
  activeRequestsCount: number;
  isLoading: boolean;
  increment: () => void;
  decrement: () => void;
}

export const useLoadingStore = create<LoadingState>((set, get) => ({
  activeRequestsCount: 0,
  isLoading: false,
  increment: () => {
    const count = get().activeRequestsCount + 1;
    set({ activeRequestsCount: count, isLoading: true });
  },
  decrement: () => {
    const count = Math.max(0, get().activeRequestsCount - 1);
    set({ activeRequestsCount: count, isLoading: count > 0 });
  },
}));
