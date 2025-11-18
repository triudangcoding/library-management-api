import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { BookService } from './book.service';
import { BookController } from './book.controller';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'your-secret-key',
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [BookController],
  providers: [BookService],
  exports: [BookService],
})
export class BookModule {}

