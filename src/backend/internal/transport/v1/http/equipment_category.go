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

type equipmentCategoryService interface {
	CreateEquipmentCategory(ctx context.Context, name, description string) (*entity.EquipmentCategory, error)
	GetAllEquipmentCategories(ctx context.Context) ([]entity.EquipmentCategory, error)
	GetEquipmentCategoryById(ctx context.Context, id int) (*entity.EquipmentCategory, error)
	PatchEquipmentCategory(ctx context.Context, id int, name, description *string) (*entity.EquipmentCategory, error)
	DeleteEquipmentCategory(ctx context.Context, id int) error
}

type EquipmentCategoryHandler struct {
	service   equipmentCategoryService
	validator validatorService
}

func NewEquipmentCategoryHandler(service equipmentCategoryService, validator validatorService) *EquipmentCategoryHandler {
	return &EquipmentCategoryHandler{service: service, validator: validator}
}

// CreateEquipmentCategory
// @Summary      Создать категорию оборудования
// @Tags         equipment-categories
// @Accept       json
// @Produce      json
// @Param        request  body  dto.EquipmentCategoryRequest  true  "Данные категории оборудования"
// @Success      201  {object}  dto.EquipmentCategoryResponse
// @Failure      400  {object}  dto.ErrorResponse "Некорректные данные запроса"
// @Failure      401  {object}  dto.ErrorResponse "Отсутствует действительный токен авторизации"
// @Failure      408  {object}  dto.ErrorResponse "Контекст запроса отменён"
// @Failure      409  {object}  dto.ErrorResponse "Категория с таким названием уже существует"
// @Failure      500  {object}  dto.ErrorResponse "Внутренняя ошибка сервера"
// @Failure      504  {object}  dto.ErrorResponse "Истекло время выполнения запроса"
// @Security     BearerAuth
// @Router       /equipment-categories [post]
func (h *EquipmentCategoryHandler) CreateEquipmentCategory(c echo.Context) error {
	var request dto.EquipmentCategoryRequest
	if err := c.Bind(&request); err != nil {
		return h.validator.ValidateError(c, errs.ErrInvalidJSON)
	}
	request.Name = strings.TrimSpace(request.Name)
	if err := h.validator.ValidateRequest(request); err != nil {
		return h.validator.ValidateError(c, err)
	}

	item, err := h.service.CreateEquipmentCategory(c.Request().Context(), request.Name, request.Description)
	if err != nil {
		return h.validator.ValidateError(c, err)
	}
	return c.JSON(http.StatusCreated, equipmentCategoryResponse(item))
}

// GetAllEquipmentCategories
// @Summary      Список категорий оборудования
// @Tags         equipment-categories
// @Produce      json
// @Success      200  {array}  dto.EquipmentCategoryResponse
// @Failure      401  {object}  dto.ErrorResponse "Отсутствует действительный токен авторизации"
// @Failure      408  {object}  dto.ErrorResponse "Контекст запроса отменён"
// @Failure      500  {object}  dto.ErrorResponse "Внутренняя ошибка сервера"
// @Failure      504  {object}  dto.ErrorResponse "Истекло время выполнения запроса"
// @Security     BearerAuth
// @Router       /equipment-categories [get]
func (h *EquipmentCategoryHandler) GetAllEquipmentCategories(c echo.Context) error {
	items, err := h.service.GetAllEquipmentCategories(c.Request().Context())
	if err != nil {
		return h.validator.ValidateError(c, err)
	}

	response := make([]dto.EquipmentCategoryResponse, 0, len(items))
	for i := range items {
		response = append(response, equipmentCategoryResponse(&items[i]))
	}
	return c.JSON(http.StatusOK, response)
}

// GetEquipmentCategoryById
// @Summary      Получить категорию оборудования
// @Tags         equipment-categories
// @Produce      json
// @Param        id  path  int  true  "ID категории оборудования"
// @Success      200  {object}  dto.EquipmentCategoryResponse
// @Failure      400  {object}  dto.ErrorResponse "Некорректные данные запроса"
// @Failure      401  {object}  dto.ErrorResponse "Отсутствует действительный токен авторизации"
// @Failure      404  {object}  dto.ErrorResponse "Категория оборудования не найдена"
// @Failure      408  {object}  dto.ErrorResponse "Контекст запроса отменён"
// @Failure      500  {object}  dto.ErrorResponse "Внутренняя ошибка сервера"
// @Failure      504  {object}  dto.ErrorResponse "Истекло время выполнения запроса"
// @Security     BearerAuth
// @Router       /equipment-categories/{id} [get]
func (h *EquipmentCategoryHandler) GetEquipmentCategoryById(c echo.Context) error {
	id, err := strconv.ParseInt(c.Param("id"), 10, 32)
	if err != nil || id < 1 {
		return h.validator.ValidateError(c, errs.ErrInvalidValue)
	}

	item, err := h.service.GetEquipmentCategoryById(c.Request().Context(), int(id))
	if err != nil {
		return h.validator.ValidateError(c, err)
	}
	return c.JSON(http.StatusOK, equipmentCategoryResponse(item))
}

// PatchEquipmentCategory
// @Summary      Обновить категорию оборудования
// @Tags         equipment-categories
// @Accept       json
// @Produce      json
// @Param        id  path  int  true  "ID категории оборудования"
// @Param        request  body  dto.PatchEquipmentCategoryRequest  true  "Поля для обновления"
// @Success      200  {object}  dto.EquipmentCategoryResponse
// @Failure      400  {object}  dto.ErrorResponse "Некорректные данные запроса"
// @Failure      401  {object}  dto.ErrorResponse "Отсутствует действительный токен авторизации"
// @Failure      404  {object}  dto.ErrorResponse "Категория оборудования не найдена"
// @Failure      408  {object}  dto.ErrorResponse "Контекст запроса отменён"
// @Failure      409  {object}  dto.ErrorResponse "Категория с таким названием уже существует"
// @Failure      500  {object}  dto.ErrorResponse "Внутренняя ошибка сервера"
// @Failure      504  {object}  dto.ErrorResponse "Истекло время выполнения запроса"
// @Security     BearerAuth
// @Router       /equipment-categories/{id} [patch]
func (h *EquipmentCategoryHandler) PatchEquipmentCategory(c echo.Context) error {
	id, err := strconv.ParseInt(c.Param("id"), 10, 32)
	if err != nil || id < 1 {
		return h.validator.ValidateError(c, errs.ErrInvalidValue)
	}

	var request dto.PatchEquipmentCategoryRequest
	if err := c.Bind(&request); err != nil {
		return h.validator.ValidateError(c, errs.ErrInvalidJSON)
	}
	if request.Name != nil {
		value := strings.TrimSpace(*request.Name)
		request.Name = &value
	}
	if err := h.validator.ValidateRequest(request); err != nil {
		return h.validator.ValidateError(c, err)
	}

	item, err := h.service.PatchEquipmentCategory(c.Request().Context(), int(id), request.Name, request.Description)
	if err != nil {
		return h.validator.ValidateError(c, err)
	}
	return c.JSON(http.StatusOK, equipmentCategoryResponse(item))
}

// DeleteEquipmentCategory
// @Summary      Удалить категорию оборудования
// @Tags         equipment-categories
// @Param        id  path  int  true  "ID категории оборудования"
// @Success      204  "Запись удалена"
// @Failure      400  {object}  dto.ErrorResponse "Некорректные данные запроса"
// @Failure      401  {object}  dto.ErrorResponse "Отсутствует действительный токен авторизации"
// @Failure      404  {object}  dto.ErrorResponse "Категория оборудования не найдена"
// @Failure      408  {object}  dto.ErrorResponse "Контекст запроса отменён"
// @Failure      409  {object}  dto.ErrorResponse "Категория используется оборудованием"
// @Failure      500  {object}  dto.ErrorResponse "Внутренняя ошибка сервера"
// @Failure      504  {object}  dto.ErrorResponse "Истекло время выполнения запроса"
// @Security     BearerAuth
// @Router       /equipment-categories/{id} [delete]
func (h *EquipmentCategoryHandler) DeleteEquipmentCategory(c echo.Context) error {
	id, err := strconv.ParseInt(c.Param("id"), 10, 32)
	if err != nil || id < 1 {
		return h.validator.ValidateError(c, errs.ErrInvalidValue)
	}

	if err := h.service.DeleteEquipmentCategory(c.Request().Context(), int(id)); err != nil {
		return h.validator.ValidateError(c, err)
	}
	return c.NoContent(http.StatusNoContent)
}

func equipmentCategoryResponse(item *entity.EquipmentCategory) dto.EquipmentCategoryResponse {
	return dto.EquipmentCategoryResponse{
		Id:          item.Id,
		Name:        item.Name,
		Description: item.Description,
	}
}
