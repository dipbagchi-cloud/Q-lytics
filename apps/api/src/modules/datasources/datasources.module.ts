import { Module } from '@nestjs/common';
import { DataSourcesController } from './datasources.controller';
import { DataSourcesService } from './datasources.service';
import { CsvConnector } from './connectors/csv.connector';

@Module({
    controllers: [DataSourcesController],
    providers: [DataSourcesService, CsvConnector],
    exports: [DataSourcesService, CsvConnector],
})
export class DataSourcesModule { }
