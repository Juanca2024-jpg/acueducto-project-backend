import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { GetProductsModule } from './modules/GetProducts.module';
import { SearchProductsModule } from './modules/SearchProduct.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: ['.env.development', '.env.test', '.env', '.env.production'],
      isGlobal: true,
    }),
    EventEmitterModule.forRoot(),

    GetProductsModule,
    SearchProductsModule,
  ],
})
export class AppModule { }
