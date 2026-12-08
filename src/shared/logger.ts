// Registro mínimo. `debug` solo escribe cuando DEBUG=true (historia H2.2).
// En producción no debe aparecer ningún mensaje de depuración.
const isProduction = process.env.NODE_ENV === 'production';

export const logger = {
  debug(message: string, meta?: unknown): void {
    if (isProduction) return;
    if (meta !== undefined) {
      console.debug(`[DEBUG] ${message}`, meta);
    } else {
      console.debug(`[DEBUG] ${message}`);
    }
  },
  info(message: string, meta?: unknown): void {
    if (meta !== undefined) {
      console.info(`[INFO] ${message}`, meta);
    } else {
      console.info(`[INFO] ${message}`);
    }
  },
  error(message: string, meta?: unknown): void {
    if (meta !== undefined) {
      console.error(`[ERROR] ${message}`, meta);
    } else {
      console.error(`[ERROR] ${message}`);
    }
  },
};