import { Lote, LoteMedia } from './entidades';

export interface FiltrosConsultaLotes {
  estado?: Lote['estado'];
  busqueda?: string;
  pagina?: number;
  limite?: number;
}

export interface ResultadoPaginado<T> {
  datos: T[];
  totalItems: number;
  paginaActual: number;
  totalPaginas: number;
}

export interface LoteRepository {
  listar(): Promise<Lote[]>;
  listarTodos(): Promise<Lote[]>;
  listarPaginado(filtros: FiltrosConsultaLotes): Promise<ResultadoPaginado<Lote>>;
  buscarPorEstado(estado: Lote['estado']): Promise<Lote[]>;
  buscarPorId(id: string): Promise<Lote | null>;
  guardar(lote: Omit<Lote, 'id' | 'mediaList'>): Promise<Lote>;
  actualizarEstado(id: string, estado: Lote['estado']): Promise<Lote | null>;
  buscarImagenesPorLote(loteId: string): Promise<LoteMedia[]>;
  guardarImagenes(media: Omit<LoteMedia, 'id'>): Promise<LoteMedia>;
}