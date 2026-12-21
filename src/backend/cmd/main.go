package main

import (
	"github.com/TwiLightDM/lab-track/internal/app"
	"github.com/TwiLightDM/lab-track/internal/config"
)

// @title        lab track api
// @version      1.0
// @description  API для управления лабораторным оборудованием
// @description
// @description ## Справочник ошибок API
// @description Ответы обработчиков об ошибках содержат поля `code` (код ошибки) и `message` (сообщение с возможными деталями). Ниже приведены коды и их значения.
// @description
// @description | HTTP | Код в поле `code` | Значение |
// @description | --- | --- | --- |
// @description | 400 | `ErrInvalidJSON` | невалидный JSON |
// @description | 400 | `ErrInvalidValue` | не валидные данные |
// @description | 400 | `ErrNoFieldsProvided` | не передано ни одно поле |
// @description | 401 | `ErrFailedParseToken` | проблема с данными внутри токена |
// @description | 401 | `ErrInvalidCredentials` | не валидные данные для входа |
// @description | 401 | `ErrInvalidToken` | проблема с токеном |
// @description | 401 | `ErrMissingToken` | отсутствует токен |
// @description | 401 | `ErrTokenExpired` | время жизни токена исчерпано |
// @description | 401 | `ErrUnknownRole` | неизвестная роль |
// @description | 403 | `ErrForbidden` | отказано в доступе |
// @description | 404 | `ErrEntityNotFound` | сущность не найдена |
// @description | 408 | `ErrContextCanceled` | Контекст запроса отменён |
// @description | 409 | `ErrDuplicatedKey` | такая сущность уже существует |
// @description | 409 | `ErrForeignKeyViolated` | ошибка внешнего ключа |
// @description | 413 | `ErrEquipmentPhotoTooLarge` | размер фото превышает 5 МБ |
// @description | 500 | `ErrFailedToSignToken` | проблема с подписанием токена |
// @description | 500 | `ErrInternalServer` | Прочие внутренние ошибки |
// @description | 503 | `ErrEquipmentStorageUnavailable` | хранилище фотографий недоступно |
// @description | 504 | `ErrDeadlineExceeded` | Истекло время выполнения запроса |
// @BasePath     /api/v1
// @securityDefinitions.apikey BearerAuth
// @in header
// @name Authorization
// @description Введите токен в формате: Bearer {token}
func main() {
	cfg := config.NewConfig()
	app.Run(cfg)
}
