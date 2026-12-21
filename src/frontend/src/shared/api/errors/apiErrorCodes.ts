export const API_ERROR_CODES = {
  INVALID_JSON: "ErrInvalidJSON",
  INVALID_VALUE: "ErrInvalidValue",
  NO_FIELDS_PROVIDED: "ErrNoFieldsProvided",

  FAILED_PARSE_TOKEN: "ErrFailedParseToken",
  INVALID_CREDENTIALS: "ErrInvalidCredentials",
  INVALID_TOKEN: "ErrInvalidToken",
  MISSING_TOKEN: "ErrMissingToken",
  TOKEN_EXPIRED: "ErrTokenExpired",
  UNKNOWN_ROLE: "ErrUnknownRole",

  FORBIDDEN: "ErrForbidden",
  ENTITY_NOT_FOUND: "ErrEntityNotFound",

  CONTEXT_CANCELED: "ErrContextCanceled",
  DUPLICATED_KEY: "ErrDuplicatedKey",
  FOREIGN_KEY_VIOLATED: "ErrForeignKeyViolated",

  EQUIPMENT_PHOTO_TOO_LARGE: "ErrEquipmentPhotoTooLarge",

  FAILED_TO_SIGN_TOKEN: "ErrFailedToSignToken",
  INTERNAL_SERVER_ERROR: "ErrInternalServer",

  EQUIPMENT_STORAGE_UNAVAILABLE: "ErrEquipmentStorageUnavailable",

  DEADLINE_EXCEEDED: "ErrDeadlineExceeded",
} as const;

export type ApiErrorCode =
  (typeof API_ERROR_CODES)[keyof typeof API_ERROR_CODES];
