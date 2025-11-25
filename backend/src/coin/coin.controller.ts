import { Body, Controller, Delete, Get, Param, Post, Query } from '@nestjs/common';
import { CoinService } from './coin.service';
import { CoinWithHistoryDto, CreateCoinDto } from './dto';

@Controller('coins')
export class CoinController {
  constructor(private readonly service: CoinService) {}

  @Get()
  async list(): Promise<CoinWithHistoryDto[]> {
    return this.service.listCoinsWithHistory();
  }

  @Get('popular')
  async popular(@Query('limit') limit?: string) {
    const n = limit ? Number(limit) : 50;
    const safe = Number.isFinite(n) && n > 0 ? n : 50;
    return this.service.listPopularCoins(safe);
  }

  @Post()
  async add(@Body() body: CreateCoinDto) {
    return this.service.addCoin(body);
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    await this.service.deleteCoin(Number(id));
    return { success: true };
  }
}
