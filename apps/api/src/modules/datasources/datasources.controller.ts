import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
    Request,
    UseInterceptors,
    UploadedFile,
    BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import * as fs from 'fs';
import * as path from 'path';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { DataSourcesService, CreateDataSourceDto, UpdateDataSourceDto } from './datasources.service';

@ApiTags('datasources')
@Controller('datasources')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DataSourcesController {
    constructor(private dataSourcesService: DataSourcesService) { }

    @Post('upload')
    @UseInterceptors(FileInterceptor('file'))
    @ApiOperation({ summary: 'Upload a file for data source' })
    @ApiResponse({ status: 201, description: 'File uploaded successfully' })
    async uploadFile(@UploadedFile() file: any) {
        if (!file) throw new BadRequestException('File is required');

        const uploadDir = path.join(process.cwd(), 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }

        const fileName = `${Date.now()}-${file.originalname}`;
        const filePath = path.join(uploadDir, fileName);

        // Write buffer to file
        fs.writeFileSync(filePath, file.buffer);

        return { filePath };
    }

    @Post()
    @ApiOperation({ summary: 'Create a new data source' })
    @ApiResponse({ status: 201, description: 'Data source created successfully' })
    async create(@Request() req, @Body() dto: CreateDataSourceDto) {
        return this.dataSourcesService.create(
            req.user.id,
            req.user.tenantId,
            req.user.siteId,
            dto,
        );
    }

    @Get()
    @ApiOperation({ summary: 'Get all data sources' })
    @ApiResponse({ status: 200, description: 'Data sources retrieved successfully' })
    async findAll(@Request() req) {
        return this.dataSourcesService.findAll(req.user.tenantId, req.user.siteId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get a data source by ID' })
    @ApiResponse({ status: 200, description: 'Data source retrieved successfully' })
    @ApiResponse({ status: 404, description: 'Data source not found' })
    async findOne(@Request() req, @Param('id') id: string) {
        return this.dataSourcesService.findOne(id, req.user.tenantId);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Update a data source' })
    @ApiResponse({ status: 200, description: 'Data source updated successfully' })
    @ApiResponse({ status: 404, description: 'Data source not found' })
    async update(
        @Request() req,
        @Param('id') id: string,
        @Body() dto: UpdateDataSourceDto,
    ) {
        return this.dataSourcesService.update(id, req.user.tenantId, req.user.id, dto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete a data source' })
    @ApiResponse({ status: 200, description: 'Data source deleted successfully' })
    @ApiResponse({ status: 404, description: 'Data source not found' })
    async remove(@Request() req, @Param('id') id: string) {
        return this.dataSourcesService.remove(id, req.user.tenantId, req.user.id);
    }

    @Post('test-connection')
    @ApiOperation({ summary: 'Test a data source connection' })
    @ApiResponse({ status: 200, description: 'Connection test result' })
    async testConnection(@Body() body: { connectionType: string; connectionConfig: any }) {
        return this.dataSourcesService.testConnection(body.connectionType, body.connectionConfig);
    }

    @Get(':id/schema')
    @ApiOperation({ summary: 'Get data source schema' })
    @ApiResponse({ status: 200, description: 'Schema retrieved successfully' })
    async getSchema(@Request() req, @Param('id') id: string) {
        return this.dataSourcesService.getSchema(id, req.user.tenantId);
    }

    @Get(':id/preview')
    @ApiOperation({ summary: 'Preview data from data source' })
    @ApiResponse({ status: 200, description: 'Data preview retrieved successfully' })
    async previewData(
        @Request() req,
        @Param('id') id: string,
        @Query('limit') limit?: number,
    ) {
        return this.dataSourcesService.previewData(id, req.user.tenantId, limit);
    }
}
