import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";

interface FastifyReplyLike {
  status(statusCode: number): {
    send(payload: unknown): unknown;
  };
}

const GENERIC_HTTP_MESSAGES: Record<number, string> = {
  [HttpStatus.BAD_REQUEST]: "Bad Request",
  [HttpStatus.UNAUTHORIZED]: "Unauthorized",
  [HttpStatus.FORBIDDEN]: "Forbidden",
  [HttpStatus.NOT_FOUND]: "Not Found",
  [HttpStatus.CONFLICT]: "Conflict",
  [HttpStatus.INTERNAL_SERVER_ERROR]: "Internal Server Error",
};

export const DEFAULT_ERROR_MESSAGES: Record<number, string> = {
  [HttpStatus.BAD_REQUEST]: "Invalid validation data",
  [HttpStatus.UNAUTHORIZED]: "Could not verify authentication token",
  [HttpStatus.FORBIDDEN]: "Authentication token is missing",
  [HttpStatus.NOT_FOUND]: "Record not found",
  [HttpStatus.CONFLICT]:
    "Cannot modify or delete record because it is referenced by other records",
  [HttpStatus.INTERNAL_SERVER_ERROR]:
    "An unexpected error occurred. Please try again later",
};

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const reply = ctx.getResponse<FastifyReplyLike>();
    const status = exception.getStatus();

    let message: string | undefined;
    let errors: string[] | undefined;

    const response = exception.getResponse();
    if (typeof response === "string") {
      message = response;
    } else if (typeof response === "object" && response !== null) {
      const body = response as Record<string, unknown>;

      if (typeof body.message === "string") {
        message = body.message;
      } else if (Array.isArray(body.message)) {
        message = (body.message as string[]).join("; ");
      }

      if (Array.isArray(body.errors)) {
        errors = body.errors.map((err) =>
          typeof err === "object" && err !== null && "message" in err
            ? String((err as { message: unknown }).message)
            : String(err),
        );
      }
    }

    const isGeneric = !message || message === GENERIC_HTTP_MESSAGES[status];

    const finalMessage = isGeneric
      ? (DEFAULT_ERROR_MESSAGES[status] ??
        DEFAULT_ERROR_MESSAGES[HttpStatus.INTERNAL_SERVER_ERROR])
      : message;

    if (!message) {
      this.logger.warn(
        `HttpException with status ${status} without custom message, using default`,
      );
    }

    return reply.status(status).send({
      status: false,
      data: null,
      message: finalMessage,
      ...(errors ? { errors } : {}),
    });
  }
}
