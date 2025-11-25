import { Injectable, Logger } from "@nestjs/common";
import axios from "axios";
import { Cron, CronExpression } from "@nestjs/schedule";
import { CoinRepository } from "./coin.repository";
import { Coin } from "./coin.entity";
import { CoinWithHistoryDto, CreateCoinDto } from "./dto";

@Injectable()
export class CoinService {
  private readonly logger = new Logger(CoinService.name);
  private intervalMs: number;

  constructor(private readonly repo: CoinRepository) {
    const env = process.env.POLL_INTERVAL_MS;
    this.intervalMs = env ? Number(env) : 10000;
    if (!this.intervalMs || this.intervalMs < 1000) {
      this.intervalMs = 10000;
    }
  }

  async ensureDefaultCoins() {
    const defaults: CreateCoinDto[] = [
      { name: "Bitcoin", symbol: "BTC", coingeckoId: "bitcoin" },
      { name: "Ethereum", symbol: "ETH", coingeckoId: "ethereum" },
    ];
    for (const c of defaults) {
      const existing = await this.repo.findByCoingeckoId(c.coingeckoId);
      if (!existing) {
        await this.repo.createCoin(c);
      }
    }
  }

  async listCoinsWithHistory(): Promise<CoinWithHistoryDto[]> {
    const coins = await this.repo.findWithHistory(10);
    return coins.map((c) => ({
      id: c.id,
      name: c.name,
      symbol: c.symbol,
      coingeckoId: c.coingeckoId,
      lastPriceUsd: c.lastPriceUsd,
      history:
        c.history?.map((h) => ({
          id: h.id,
          priceUsd: h.priceUsd,
          createdAt: h.createdAt.toISOString(),
        })) ?? [],
    }));
  }

  async addCoin(dto: CreateCoinDto): Promise<Coin> {
    this.validateCoinInput(dto);
    const existing = await this.repo.findByCoingeckoId(dto.coingeckoId);
    if (existing) {
      return existing;
    }
    return this.repo.createCoin(dto);
  }

  async deleteCoin(id: number): Promise<void> {
    await this.repo.deleteCoin(id);
  }

  private validateCoinInput(dto: CreateCoinDto) {
    if (!dto.name?.trim() || !dto.symbol?.trim() || !dto.coingeckoId?.trim()) {
      throw new Error("All fields (name, symbol, coingeckoId) are required");
    }
    if (!/^[a-z0-9-]+$/i.test(dto.coingeckoId)) {
      throw new Error("coingeckoId must be alphanumeric with dashes");
    }
  }

  @Cron(CronExpression.EVERY_10_SECONDS)
  async pollPrices() {
    try {
      const coins = await this.repo.findAll();
      if (!coins.length) {
        await this.ensureDefaultCoins();
      }
      const refreshed = await this.repo.findAll();
      await this.fetchAndUpdate(refreshed);
    } catch (e) {
      this.logger.error("Price polling failed", e as Error);
    }
  }

  private async fetchAndUpdate(coins: Coin[]) {
    if (!coins.length) return;

    const ids = coins.map((c) => c.coingeckoId).join(",");
    const url = `https://api.coingecko.com/api/v3/simple/price`;
    try {
      const { data } = await axios.get(url, {
        params: {
          ids,
          vs_currencies: "usd",
        },
      });

      for (const coin of coins) {
        const entry = data[coin.coingeckoId];
        if (!entry || typeof entry.usd !== "number") continue;
        const priceStr = entry.usd.toString();
        if (coin.lastPriceUsd !== priceStr) {
          await this.repo.updateLastPrice(coin, priceStr);
        }
      }
    } catch (err: any) {
      if (axios.isAxiosError(err) && err.response?.status === 429) {
        this.logger.warn("CoinGecko rate limit hit (429)");
        return;
      }
      this.logger.error("Error fetching prices from CoinGecko", err);
    }
  }

  async listPopularCoins(limit = 50) {
    try {
      const { data } = await axios.get(
        "https://api.coingecko.com/api/v3/coins/markets",
        {
          params: {
            vs_currency: "usd",
            order: "market_cap_desc",
            per_page: Math.min(limit, 250),
            page: 1,
            sparkline: false,
          },
        }
      );

      return data.map((item: any) => ({
        id: item.id as string,
        symbol: (item.symbol as string | undefined)?.toUpperCase() ?? "",
        name: item.name ?? "",
        currentPriceUsd: item.current_price ?? null,
      }));
    } catch (err: any) {
      this.logger.error("Error fetching popular coins from CoinGecko", err);
      return [];
    }
  }
}
