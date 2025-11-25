import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Coin } from './coin.entity';

@Entity('price_history')
export class PriceHistory {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Coin, (coin) => coin.history, { onDelete: 'CASCADE' })
  coin!: Coin;

  @Column({ type: 'decimal', precision: 18, scale: 8 })
  priceUsd!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
