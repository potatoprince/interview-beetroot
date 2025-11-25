import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Coin } from './coin.entity';
import { PriceHistory } from './price-history.entity';
import { CoinRepository } from './coin.repository';
import { CoinService } from './coin.service';
import { CoinController } from './coin.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Coin, PriceHistory])],
  providers: [CoinRepository, CoinService],
  controllers: [CoinController],
})
export class CoinModule {}
