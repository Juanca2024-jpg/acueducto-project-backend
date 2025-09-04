import { GetProductsUseCase } from '@/application/use-case/GetProducts.use-case';
import { PrismaModule } from '@/config/prisma/prisma.module';
import { GetProductsRepository } from '@/domain/repositories/GetProducts.repository';
import { GetProductsController } from '@/infrastructure/controllers/GetProducts.controller';
import { GetProductsPrisma } from '@/infrastructure/prisma/GetProducts.prisma';
import { Module } from '@nestjs/common';

@Module({
  imports: [PrismaModule],
  controllers: [GetProductsController],
  providers: [
    GetProductsUseCase,
    {
      provide: GetProductsRepository,
      useClass: GetProductsPrisma,
    },
  ],
})
export class GetProductsModule {}