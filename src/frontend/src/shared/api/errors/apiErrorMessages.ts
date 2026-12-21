import { API_ERROR_CODES, type ApiErrorCode } from "./apiErrorCodes";

export const API_ERROR_MESSAGES: Record<ApiErrorCode, string> = {
  [API_ERROR_CODES.INVALID_JSON]: "Не удалось обработать отправленные данные.",

  [API_ERROR_CODES.INVALID_VALUE]: "Проверьте правильность заполнения полей.",

  [API_ERROR_CODES.NO_FIELDS_PROVIDED]: "Заполните хотя бы одно поле.",

  [API_ERROR_CODES.FAILED_PARSE_TOKEN]:
    "Не удалось проверить данные авторизации.",

  [API_ERROR_CODES.INVALID_CREDENTIALS]: "Неверный логин или пароль.",

  [API_ERROR_CODES.INVALID_TOKEN]:
    "Ошибка авторизации. Войдите в систему повторно.",

  [API_ERROR_CODES.MISSING_TOKEN]: "Необходимо авторизоваться.",

  [API_ERROR_CODES.TOKEN_EXPIRED]:
    "Срок действия авторизации истёк. Войдите в систему повторно.",

  [API_ERROR_CODES.UNKNOWN_ROLE]: "Выбрана неизвестная роль пользователя.",

  [API_ERROR_CODES.FORBIDDEN]:
    "У вас недостаточно прав для выполнения операции.",

  [API_ERROR_CODES.ENTITY_NOT_FOUND]:
    "Пользователь с данной почтой не существует.",

  [API_ERROR_CODES.CONTEXT_CANCELED]: "Запрос был отменён. Попробуйте ещё раз.",

  [API_ERROR_CODES.DUPLICATED_KEY]:
    "Пользователь с такой почтой уже существует.",

  [API_ERROR_CODES.FOREIGN_KEY_VIOLATED]:
    "Невозможно выполнить операцию: связанные данные используются в системе.",

  [API_ERROR_CODES.EQUIPMENT_PHOTO_TOO_LARGE]:
    "Размер фотографии не должен превышать 5 МБ.",

  [API_ERROR_CODES.FAILED_TO_SIGN_TOKEN]:
    "Не удалось выполнить авторизацию. Попробуйте позже.",

  [API_ERROR_CODES.INTERNAL_SERVER_ERROR]:
    "Произошла ошибка сервера. Попробуйте позже.",

  [API_ERROR_CODES.EQUIPMENT_STORAGE_UNAVAILABLE]:
    "Не удалось загрузить фотографию. Хранилище временно недоступно.",

  [API_ERROR_CODES.DEADLINE_EXCEEDED]:
    "Время ожидания ответа истекло. Попробуйте ещё раз.",
};

export const DEFAULT_API_ERROR_MESSAGE =
  "Произошла ошибка. Попробуйте ещё раз.";
