import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../database/prisma.service';
import * as bcrypt from 'bcrypt';

export interface LoginDto {
    email: string;
    password: string;
}

export interface RegisterDto {
    email: string;
    username: string;
    displayName: string;
    password: string;
    tenantId: string;
}

export interface AuthResponse {
    accessToken: string;
    refreshToken: string;
    user: {
        id: string;
        email: string;
        username: string;
        displayName: string;
        role: string;
        license: string;
        tenantId: string;
        siteId: string | null;
    };
}

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
    ) { }

    async login(loginDto: LoginDto): Promise<AuthResponse> {
        // Find user
        const user = await this.prisma.user.findUnique({
            where: { email: loginDto.email },
            include: {
                tenant: true,
                site: true,
            },
        });

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        if (!user.isActive) {
            throw new UnauthorizedException('Account is inactive');
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(
            loginDto.password,
            user.passwordHash || '',
        );

        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Generate tokens
        const payload = {
            sub: user.id,
            email: user.email,
            role: user.role,
            tenantId: user.tenantId,
            siteId: user.siteId,
        };

        const accessToken = this.jwtService.sign(payload);
        const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });

        // Create session
        await this.prisma.session.create({
            data: {
                userId: user.id,
                tenantId: user.tenantId,
                siteId: user.siteId,
                accessToken,
                refreshToken,
                expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
            },
        });

        // Update last login
        await this.prisma.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
        });

        // Log audit event
        await this.prisma.auditLog.create({
            data: {
                tenantId: user.tenantId,
                siteId: user.siteId,
                userId: user.id,
                username: user.username,
                action: 'login',
                resource: 'user',
                resourceId: user.id,
                success: true,
                timestamp: new Date(),
            },
        });

        return {
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                displayName: user.displayName,
                role: user.role,
                license: user.license,
                tenantId: user.tenantId,
                siteId: user.siteId,
            },
        };
    }

    async register(registerDto: RegisterDto): Promise<AuthResponse> {
        // Check if user exists
        const existingUser = await this.prisma.user.findFirst({
            where: {
                OR: [
                    { email: registerDto.email },
                    { username: registerDto.username },
                ],
            },
        });

        if (existingUser) {
            throw new UnauthorizedException('User already exists');
        }

        // Hash password
        const passwordHash = await bcrypt.hash(registerDto.password, 10);

        // Create user
        const user = await this.prisma.user.create({
            data: {
                email: registerDto.email,
                username: registerDto.username,
                displayName: registerDto.displayName,
                passwordHash,
                tenantId: registerDto.tenantId,
                role: 'viewer',
                license: 'viewer',
                isActive: true,
                isEmailVerified: false,
                attributes: {},
            },
        });

        // Log audit event
        await this.prisma.auditLog.create({
            data: {
                tenantId: user.tenantId,
                userId: user.id,
                username: user.username,
                action: 'create',
                resource: 'user',
                resourceId: user.id,
                success: true,
                timestamp: new Date(),
            },
        });

        // Login the user
        return this.login({
            email: registerDto.email,
            password: registerDto.password,
        });
    }

    async logout(accessToken: string): Promise<void> {
        // Find and delete session
        const session = await this.prisma.session.findUnique({
            where: { accessToken },
            include: { user: true },
        });

        if (session) {
            await this.prisma.session.delete({
                where: { accessToken },
            });

            // Log audit event
            await this.prisma.auditLog.create({
                data: {
                    tenantId: session.tenantId,
                    siteId: session.siteId,
                    userId: session.userId,
                    username: session.user.username,
                    action: 'logout',
                    resource: 'user',
                    resourceId: session.userId,
                    success: true,
                    timestamp: new Date(),
                },
            });
        }
    }

    async refreshToken(refreshToken: string): Promise<AuthResponse> {
        // Find session
        const session = await this.prisma.session.findUnique({
            where: { refreshToken },
            include: { user: true },
        });

        if (!session) {
            throw new UnauthorizedException('Invalid refresh token');
        }

        // Generate new tokens
        const payload = {
            sub: session.user.id,
            email: session.user.email,
            role: session.user.role,
            tenantId: session.user.tenantId,
            siteId: session.user.siteId,
        };

        const accessToken = this.jwtService.sign(payload);
        const newRefreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });

        // Update session
        await this.prisma.session.update({
            where: { id: session.id },
            data: {
                accessToken,
                refreshToken: newRefreshToken,
                expiresAt: new Date(Date.now() + 60 * 60 * 1000),
                lastActivityAt: new Date(),
            },
        });

        return {
            accessToken,
            refreshToken: newRefreshToken,
            user: {
                id: session.user.id,
                email: session.user.email,
                username: session.user.username,
                displayName: session.user.displayName,
                role: session.user.role,
                license: session.user.license,
                tenantId: session.user.tenantId,
                siteId: session.user.siteId,
            },
        };
    }

    async validateUser(userId: string): Promise<any> {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                tenant: true,
                site: true,
            },
        });

        if (!user || !user.isActive) {
            return null;
        }

        return user;
    }
}
