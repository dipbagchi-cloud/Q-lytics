import { Module } from '@nestjs/common';
import { WorkbooksService } from './workbooks.service';
import { WorkbooksController } from './workbooks.controller';
import { PrismaService } from '../../database/prisma.service';

@Module({
    controllers: [WorkbooksController],
    providers: [WorkbooksService, PrismaService], // Including PrismaService just in case it's not global
    exports: [WorkbooksService],
})
export class WorkbooksModule { }
