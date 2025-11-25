import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Coin } from './coin.entity';
import { PriceHistory } from './price-history.entity';
import { CreateCoinDto } from './dto';

@Injectable()
export class CoinRepository {
  constructor(
    @InjectRepository(Coin) private readonly repo: Repository<Coin>,
    @InjectRepository(PriceHistory)
    private readonly historyRepo: Repository<PriceHistory>,
  ) {}

  async findAll(): Promise<Coin[]> {
    return this.repo.find();
  }

  async findWithHistory(limitPerCoin: number): Promise<Coin[]> {
    const coins = await this.repo.find({
      relations: ['history'],
      order: { history: { createdAt: 'DESC' } },
    });

    for (const coin of coins) {
      if (coin.history && coin.history.length > limitPerCoin) {
        coin.history = coin.history.slice(0, limitPerCoin);
      }
    }

    return coins;
  }

  async findByCoingeckoId(coingeckoId: string): Promise<Coin | null> {
    return this.repo.findOne({ where: { coingeckoId } });
  }

  async createCoin(dto: CreateCoinDto): Promise<Coin> {
    const entity = this.repo.create({
      name: dto.name.trim(),
      symbol: dto.symbol.trim().toUpperCase(),
      coingeckoId: dto.coingeckoId.trim().toLowerCase(),
    });
    return this.repo.save(entity);
  }

  async updateLastPrice(coin: Coin, priceUsd: string): Promise<void> {
    coin.lastPriceUsd = priceUsd;
    await this.repo.save(coin);
    const history = this.historyRepo.create({ coin, priceUsd });
    await this.historyRepo.save(history);

    const recent = await this.historyRepo.find({
      where: { coin: { id: coin.id } },
      order: { createdAt: 'DESC' },
      skip: 10,
    });
    if (recent.length) {
      await this.historyRepo.remove(recent);
    }
  }

  async deleteCoin(id: number): Promise<void> {
    await this.repo.delete(id);
  }
}
