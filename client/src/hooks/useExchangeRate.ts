import { trpc } from '@/lib/trpc';

export function useExchangeRate() {
  const { data, isLoading, error } = trpc.exchangeRate.getRate.useQuery(undefined, {
    staleTime: 1000 * 60 * 60,
    refetchOnWindowFocus: false,
  });

  const rate = data?.rate || 0.0667;
  const usdToGhs = 1 / rate;

  const convertToUSD = (amountGHS: number): number => {
    return Number((amountGHS * rate).toFixed(2));
  };

  const convertToGHS = (amountUSD: number): number => {
    return Number((amountUSD * usdToGhs).toFixed(2));
  };

  const formatPrice = (amountGHS: number, currency: 'GHS' | 'USD' = 'GHS'): string => {
    if (currency === 'GHS') {
      return `GH₵ ${amountGHS.toLocaleString()}`;
    } else {
      const amountUSD = convertToUSD(amountGHS);
      return `$${amountUSD.toLocaleString()}`;
    }
  };

  return {
    rate,
    usdToGhs,
    isLoading,
    error,
    convertToUSD,
    convertToGHS,
    formatPrice,
    lastUpdated: data?.fetchedAt,
    source: data?.source,
  };
}
