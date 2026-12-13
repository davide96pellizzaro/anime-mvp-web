// Errori API condivisi (P08 backend).
export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const badRequest = (msg = 'bad_request') => new ApiError(400, 'bad_request', msg);
export const unauthorized = (msg = 'authentication_required') => new ApiError(401, 'unauthorized', msg);
export const forbidden = (msg = 'forbidden') => new ApiError(403, 'forbidden', msg);
export const notFound = (msg = 'not_found') => new ApiError(404, 'not_found', msg);
export const conflict = (msg = 'conflict') => new ApiError(409, 'conflict', msg);