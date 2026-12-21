package httpapi

import (
	"context"
	"net/http"
	"strconv"
	"strings"

	"github.com/TwiLightDM/lab-track/internal/dto"
	"github.com/TwiLightDM/lab-track/internal/entity"
	errs "github.com/TwiLightDM/lab-track/internal/errors"
	"github.com/labstack/echo/v4"
)

type locationService interface {
	CreateLocation(ctx context.Context, address string, room int) (*entity.Location, error)
	GetAllLocations(ctx context.Context) ([]entity.Location, error)
	GetLocationById(ctx context.Context, id int) (*entity.Location, error)
	PatchLocation(ctx context.Context, id int, address *string, room *int, isActive *bool) (*entity.Location, error)
	DeleteLocation(ctx context.Context, id int) error
}

type LocationHandler struct {
	service   locationService
	validator validatorService
}

func NewLocationHandler(service locationService, validator validatorService) *LocationHandler {
	return &LocationHandler{service: service, validator: validator}
}

// CreateLocation
// @Summary      Создать кабинет
// @Tags         locations
// @Accept       json
// @Produce      json
// @Param        request  body  dto.LocationRequest  true  "Данные кабинета"
// @Success      201  {object}  dto.LocationResponse
// @Failure      400  {object}  dto.ErrorResponse "Некорректные данные запроса"
// @Failure      401  {object}  dto.ErrorResponse "Отсутствует действительный токен авторизации"
// @Failure      408  {object}  dto.ErrorResponse "Контекст запроса отменён"
// @Failure      409  {object}  dto.ErrorResponse "Локация с таким адресом и номером помещения уже существует"
// @Failure      500  {object}  dto.ErrorResponse "Внутренняя ошибка сервера"
// @Failure      504  {object}  dto.ErrorResponse "Истекло время выполнения запроса"
// @Security     BearerAuth
// @Router       /locations [post]
func (h *LocationHandler) CreateLocation(c echo.Context) error {
	var request dto.LocationRequest
	if err := c.Bind(&request); err != nil {
		return h.validator.ValidateError(c, errs.ErrInvalidJSON)
	}
	request.Address = strings.TrimSpace(request.Address)

	if err := h.validator.ValidateRequest(request); err != nil {
		return h.validator.ValidateError(c, err)
	}

	item, err := h.service.CreateLocation(c.Request().Context(), request.Address, request.Room)
	if err != nil {
		return h.validator.ValidateError(c, err)
	}

	return c.JSON(http.StatusCreated, locationResponse(item))
}

// GetAllLocations
// @Summary      Список кабинетов
// @Tags         locations
// @Produce      json
// @Success      200  {array}  dto.LocationResponse
// @Failure      401  {object}  dto.ErrorResponse "Отсутствует действительный токен авторизации"
// @Failure      408  {object}  dto.ErrorResponse "Контекст запроса отменён"
// @Failure      500  {object}  dto.ErrorResponse "Внутренняя ошибка сервера"
// @Failure      504  {object}  dto.ErrorResponse "Истекло время выполнения запроса"
// @Security     BearerAuth
// @Router       /locations [get]
func (h *LocationHandler) GetAllLocations(c echo.Context) error {
	items, err := h.service.GetAllLocations(c.Request().Context())
	if err != nil {
		return h.validator.ValidateError(c, err)
	}

	response := make([]dto.LocationResponse, 0, len(items))
	for i := range items {
		response = append(response, locationResponse(&items[i]))
	}

	return c.JSON(http.StatusOK, response)
}

// GetLocationById
// @Summary      Получить кабинет
// @Tags         locations
// @Produce      json
// @Param        id  path  int  true  "ID кабинета"
// @Success      200  {object}  dto.LocationResponse
// @Failure      400  {object}  dto.ErrorResponse "Некорректные данные запроса"
// @Failure      401  {object}  dto.ErrorResponse "Отсутствует действительный токен авторизации"
// @Failure      404  {object}  dto.ErrorResponse "Локация не найдена"
// @Failure      408  {object}  dto.ErrorResponse "Контекст запроса отменён"
// @Failure      500  {object}  dto.ErrorResponse "Внутренняя ошибка сервера"
// @Failure      504  {object}  dto.ErrorResponse "Истекло время выполнения запроса"
// @Security     BearerAuth
// @Router       /locations/{id} [get]
func (h *LocationHandler) GetLocationById(c echo.Context) error {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		return h.validator.ValidateError(c, errs.ErrInvalidValue)
	}

	item, err := h.service.GetLocationById(c.Request().Context(), id)
	if err != nil {
		return h.validator.ValidateError(c, err)
	}

	return c.JSON(http.StatusOK, locationResponse(item))
}

// PatchLocation
// @Summary      Обновить кабинет
// @Tags         locations
// @Accept       json
// @Produce      json
// @Param        id  path  int  true  "ID кабинета"
// @Param        request  body  dto.PatchLocationRequest  true  "Поля для обновления"
// @Success      200  {object}  dto.LocationResponse
// @Failure      400  {object}  dto.ErrorResponse "Некорректные данные запроса"
// @Failure      401  {object}  dto.ErrorResponse "Отсутствует действительный токен авторизации"
// @Failure      404  {object}  dto.ErrorResponse "Локация не найдена"
// @Failure      408  {object}  dto.ErrorResponse "Контекст запроса отменён"
// @Failure      409  {object}  dto.ErrorResponse "Локация с таким адресом и номером помещения уже существует"
// @Failure      500  {object}  dto.ErrorResponse "Внутренняя ошибка сервера"
// @Failure      504  {object}  dto.ErrorResponse "Истекло время выполнения запроса"
// @Security     BearerAuth
// @Router       /locations/{id} [patch]
func (h *LocationHandler) PatchLocation(c echo.Context) error {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		return h.validator.ValidateError(c, errs.ErrInvalidValue)
	}

	var request dto.PatchLocationRequest
	if err = c.Bind(&request); err != nil {
		return h.validator.ValidateError(c, errs.ErrInvalidJSON)
	}
	if request.Address != nil {
		request.Address = new(strings.TrimSpace(*request.Address))
	}

	if err = h.validator.ValidateRequest(request); err != nil {
		return h.validator.ValidateError(c, err)
	}

	item, err := h.service.PatchLocation(c.Request().Context(), id, request.Address, request.Room, request.IsActive)
	if err != nil {
		return h.validator.ValidateError(c, err)
	}

	return c.JSON(http.StatusOK, locationResponse(item))
}

// DeleteLocation
// @Summary      Удалить кабинет
// @Tags         locations
// @Param        id  path  int  true  "ID кабинета"
// @Success      204  "Запись удалена"
// @Failure      400  {object}  dto.ErrorResponse "Некорректные данные запроса"
// @Failure      401  {object}  dto.ErrorResponse "Отсутствует действительный токен авторизации"
// @Failure      404  {object}  dto.ErrorResponse "Локация не найдена"
// @Failure      408  {object}  dto.ErrorResponse "Контекст запроса отменён"
// @Failure      500  {object}  dto.ErrorResponse "Внутренняя ошибка сервера, в том числе если локация используется оборудованием"
// @Failure      504  {object}  dto.ErrorResponse "Истекло время выполнения запроса"
// @Security     BearerAuth
// @Router       /locations/{id} [delete]
func (h *LocationHandler) DeleteLocation(c echo.Context) error {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		return h.validator.ValidateError(c, errs.ErrInvalidValue)
	}

	if err = h.service.DeleteLocation(c.Request().Context(), id); err != nil {
		return h.validator.ValidateError(c, err)
	}

	return c.NoContent(http.StatusNoContent)
}

func locationResponse(item *entity.Location) dto.LocationResponse {
	return dto.LocationResponse{
		Id:       item.Id,
		Address:  item.Address,
		Room:     item.Room,
		IsActive: item.IsActive,
	}
}
