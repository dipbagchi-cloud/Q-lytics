import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { DataSourcesModule } from './modules/datasources/datasources.module';
import { WorkbooksModule } from './modules/workbooks/workbooks.module';
import { ViewsModule } from './modules/views/views.module';
import { QueryModule } from './modules/query/query.module';
import { ProjectsModule } from './modules/projects/projects.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Database
    DatabaseModule,

    // Feature modules
    AuthModule,
    UsersModule,
    DataSourcesModule,
    WorkbooksModule,
    ViewsModule,
    QueryModule,
    ProjectsModule,
  ],
})
export class AppModule { }
