import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { UsuarioRepository } from './dominio/usuarios.repository';
import { USUARIO_REPOSITORY } from './usuarios.tokens';
import { Usuario, UsuarioAdmin } from './dominio/entidades';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsuariosService {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly repo: UsuarioRepository,
    private readonly prisma: PrismaService,
  ) {}

  buscarPorId(id: string): Promise<Usuario | null> {
    return this.repo.buscarPorId(id);
  }

  async listarParaAdmin(): Promise<UsuarioAdmin[]> {
    const usuarios = await this.prisma.usuario.findMany({
      select: {
        id: true,
        correo: true,
        rol: true,
        bloqueado: true,
        motivoBloqueo: true,
        _count: { select: { ofertas: true } },
        ventas: { select: { estadoPago: true } },
      },
      orderBy: { correo: 'asc' },
    });

    return usuarios.map(({ _count, ventas, ...usuario }) => ({
      ...usuario,
      totalOfertas: _count.ofertas,
      lotesGanados: ventas.filter((v) => v.estadoPago === 'PENDIENTE' || v.estadoPago === 'PAGADO').length,
      pagosIncumplidos: ventas.filter((v) => v.estadoPago === 'INCUMPLIDO' || v.estadoPago === 'CANCELADO').length,
    }));
  }

  async buscarParaAdmin(id: string): Promise<UsuarioAdmin> {
    const usuario = (await this.listarParaAdmin()).find((u) => u.id === id);
    if (!usuario) {
      throw new NotFoundException(`Usuario con id ${id} no encontrado.`);
    }
    return usuario;
  }

  async cambiarBloqueo(id: string, bloqueado: boolean, motivo?: string): Promise<UsuarioAdmin> {
    const usuario = await this.prisma.usuario.findUnique({ where: { id } });
    if (!usuario) {
      throw new NotFoundException(`Usuario con id ${id} no encontrado.`);
    }
    if (usuario.rol === 'ADMIN') {
      throw new ConflictException('No se puede bloquear a un administrador.');
    }
    await this.prisma.usuario.update({
      where: { id },
      data: { bloqueado, motivoBloqueo: bloqueado ? motivo?.trim() ?? null : null },
    });
    return this.buscarParaAdmin(id);
  }
}
