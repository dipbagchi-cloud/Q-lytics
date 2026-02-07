import {
    Controller,
    Post,
    Get,
    Body,
    Param,
    Query,
    UseGuards,
    Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { QueryService } from './query.service';
import { VizSpec } from '@tableau-replica/types';

@ApiTags('query')
@Controller('query')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class QueryController {
    constructor(private queryService: QueryService) { }

    @Post('execute')
    @ApiOperation({ summary: 'Execute a VizSpec query' })
    @ApiResponse({ status: 200, description: 'Query executed successfully' })
    @ApiResponse({ status: 400, description: 'Invalid VizSpec' })
    async execute(
        @Request() req,
        @Body() body: { vizSpec: VizSpec; dataSourceId: string },
    ) {
        return this.queryService.execute(
            body.vizSpec,
            body.dataSourceId,
            req.user.tenantId,
            req.user,
        );
    }

    @Post('explain')
    @ApiOperation({ summary: 'Explain a VizSpec query (get execution plan)' })
    @ApiResponse({ status: 200, description: 'Query plan generated successfully' })
    async explain(
        @Request() req,
        @Body() body: { vizSpec: VizSpec; dataSourceId: string },
    ) {
        return this.queryService.explain(
            body.vizSpec,
            body.dataSourceId,
            req.user.tenantId,
            req.user,
        );
    }

    @Get('distinct/:dataSourceId/:fieldName')
    @ApiOperation({ summary: 'Get distinct values for a field' })
    @ApiResponse({ status: 200, description: 'Distinct values retrieved successfully' })
    async getDistinctValues(
        @Request() req,
        @Param('dataSourceId') dataSourceId: string,
        @Param('fieldName') fieldName: string,
        @Query('limit') limit?: number,
    ) {
        return this.queryService.getDistinctValues(
            dataSourceId,
            fieldName,
            req.user.tenantId,
            limit,
        );
    }

    @Get('stats/:dataSourceId/:fieldName')
    @ApiOperation({ summary: 'Get field statistics' })
    @ApiResponse({ status: 200, description: 'Field statistics retrieved successfully' })
    async getFieldStats(
        @Request() req,
        @Param('dataSourceId') dataSourceId: string,
        @Param('fieldName') fieldName: string,
    ) {
        return this.queryService.getFieldStats(
            dataSourceId,
            fieldName,
            req.user.tenantId,
        );
    }
}
