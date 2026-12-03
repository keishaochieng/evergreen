import { Controller, Get, Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ListingsModule } from './listings/listings.module';
import { ReservationsModule } from './reservations/reservations.module';
import { AdminModule } from './admin/admin.module';

@Controller()
class HealthController {
  @Get()
  health() {
    return { status: 'ok', app: 'evergreen-api' };
  }
}

@Module({
  imports: [PrismaModule, AuthModule, ListingsModule, ReservationsModule, AdminModule],
  controllers: [HealthController],
})
export class AppModule {}
