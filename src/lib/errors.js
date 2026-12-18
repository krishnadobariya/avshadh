export class AppError extends Error {
  constructor(message, { code = "INTERNAL_ERROR", status = 500, cause } = {}) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.cause = cause;
  }
}

export function normalizeError(error, fallbackMessage = "Something went wrong.") {
  if (error instanceof AppError) {
    return {
      message: error.message,
      code: error.code,
      status: error.status,
    };
  }

  if (error && typeof error === "object" && "message" in error) {
    return {
      message: String(error.message || fallbackMessage),
      code: String(error.code || "UNKNOWN_ERROR"),
      status: 500,
    };
  }

  return {
    message: fallbackMessage,
    code: "UNKNOWN_ERROR",
    status: 500,
  };
}

export function actionSuccess(data = null, message = "") {
  return { ok: true, data, message, error: null, fieldErrors: null };
}

export function actionError(error, fieldErrors = null) {
  const normalized =
    typeof error === "string" ? { message: error, code: "ERROR" } : normalizeError(error);
  return {
    ok: false,
    data: null,
    message: "",
    error: normalized.message,
    code: normalized.code,
    fieldErrors,
  };
}
