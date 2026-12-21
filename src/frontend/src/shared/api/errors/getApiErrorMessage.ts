import axios from "axios";

import {
  API_ERROR_MESSAGES,
  DEFAULT_API_ERROR_MESSAGE,
} from "./apiErrorMessages";
import { API_ERROR_CODES } from "./apiErrorCodes";

export const getApiErrorCode = (error: unknown): string | undefined => {
  if (!axios.isAxiosError(error)) {
    return undefined;
  }

  const code = error.response?.data?.code;

  return typeof code === "string" ? code : undefined;
};

export const getApiErrorMessage = (error: unknown): string => {
  const code = getApiErrorCode(error);

  if (!code) {
    return DEFAULT_API_ERROR_MESSAGE;
  }

  return (
    API_ERROR_MESSAGES[code as keyof typeof API_ERROR_MESSAGES] ??
    DEFAULT_API_ERROR_MESSAGE
  );
};

export const isEquipmentPhotoError = (error: unknown): boolean => {
  const code = getApiErrorCode(error);

  return (
    code === API_ERROR_CODES.EQUIPMENT_PHOTO_TOO_LARGE ||
    code === API_ERROR_CODES.EQUIPMENT_STORAGE_UNAVAILABLE
  );
};
