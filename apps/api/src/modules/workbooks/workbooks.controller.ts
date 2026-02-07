import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    UseGuards,
    Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { WorkbooksService, CreateWorkbookDto, UpdateWorkbookDto } from './workbooks.service';

@ApiTags('workbooks')
@Controller('workbooks')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class WorkbooksController {
    constructor(private workbooksService: WorkbooksService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new workbook' })
    @ApiResponse({ status: 201, description: 'Workbook created successfully' })
    async create(@Request() req, @Body() dto: CreateWorkbookDto) {
        return this.workbooksService.create(req.user.id, req.user.tenantId, req.user.siteId, dto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all workbooks' })
    @ApiResponse({ status: 200, description: 'Workbooks retrieved successfully' })
    async findAll(@Request() req) {
        return this.workbooksService.findAll(req.user.tenantId, req.user.siteId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get a workbook by ID' })
    @ApiResponse({ status: 200, description: 'Workbook retrieved successfully' })
    @ApiResponse({ status: 404, description: 'Workbook not found' })
    async findOne(@Request() req, @Param('id') id: string) {
        return this.workbooksService.findOne(id, req.user.tenantId);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Update a workbook' })
    @ApiResponse({ status: 200, description: 'Workbook updated successfully' })
    @ApiResponse({ status: 404, description: 'Workbook not found' })
    async update(
        @Request() req,
        @Param('id') id: string,
        @Body() dto: UpdateWorkbookDto,
    ) {
        return this.workbooksService.update(id, req.user.tenantId, req.user.id, dto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete a workbook' })
    @ApiResponse({ status: 200, description: 'Workbook deleted successfully' })
    @ApiResponse({ status: 404, description: 'Workbook not found' })
    async remove(@Request() req, @Param('id') id: string) {
        return this.workbooksService.remove(id, req.user.tenantId);
    }
}
