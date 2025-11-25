import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { PriceHistory } from './price-history.entity';

@Entity('coins')
@Unique(['coingeckoId'])
export class Coin {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 64 })
  name!: string;

  @Column({ length: 64 })
  symbol!: string;

  @Column({ length: 128 })
  coingeckoId!: string;

  @Column({ type: 'decimal', precision: 18, scale: 8, nullable: true })
  lastPriceUsd!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @OneToMany(() => PriceHistory, (h) => h.coin)
  history!: PriceHistory[];
}
