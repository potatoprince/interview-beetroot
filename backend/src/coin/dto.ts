export interface CreateCoinDto {
  name: string;
  symbol: string;
  coingeckoId: string;
}

export interface CoinResponseDto {
  id: number;
  name: string;
  symbol: string;
  coingeckoId: string;
  lastPriceUsd: string | null;
}

export interface PriceHistoryDto {
  id: number;
  priceUsd: string;
  createdAt: string;
}

export interface CoinWithHistoryDto extends CoinResponseDto {
  history: PriceHistoryDto[];
}
