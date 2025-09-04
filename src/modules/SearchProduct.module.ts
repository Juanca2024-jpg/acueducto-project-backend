import { SearchProductUseCase } from '@/application/use-case/SearchProduct.use-case';
import { PrismaModule } from '@/config/prisma/prisma.module';
import { SearchProductsRepository } from '@/domain/repositories/SearchProduct.repository';
import { SearchProductController } from '@/infrastructure/controllers/SearchProduct.controller';
import { SearchProductsPrisma } from '@/infrastructure/prisma/SearchProduct.prisma';
import { Module } from '@nestjs/common';

@Module({
  imports: [PrismaModule],
  controllers: [SearchProductController],
  providers: [
    SearchProductUseCase,
    {
      provide: SearchProductsRepository,
      useClass: SearchProductsPrisma,
    },
  ],
})
export class SearchProductsModule {}