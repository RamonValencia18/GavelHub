export class UsuarioNoEncontradoError extends Error {
  constructor(usuarioId: string) {
    super(`No existe el usuario ${usuarioId}`);
  }
}
export class ParticipanteBloqueadoError extends Error {
  constructor(usuarioId: string) {
    super(
      'Tu cuenta está bloqueada y no puede ofertar. Comunícate con la casa de subastas.',
    );
    this.name = 'ParticipanteBloqueadoError';
    void usuarioId;
  }
}
