package httpapi

import (
	"context"
	"errors"
	"fmt"
	"io"
	"mime"
	"mime/multipart"
	"net/http"
	"net/url"
	"strconv"
	"strings"

	"github.com/TwiLightDM/lab-track/internal/dto"
	"github.com/TwiLightDM/lab-track/internal/entity"
	errs "github.com/TwiLightDM/lab-track/internal/errors"
	"github.com/labstack/echo/v4"
)

const maxEquipmentPhotoSize = 5 * 1024 * 1024
const maxMultipartSize = maxEquipmentPhotoSize + 1024*1024

type equipmentService interface {
	CreateEquipment(
		ctx context.Context,
		name, serialNumber, state, description string,
		categoryId, locationId int,
		photo *entity.EquipmentPhoto,
	) (*entity.Equipment, error)
	GetAllEquipment(ctx context.Context, filter entity.EquipmentFilter) ([]entity.Equipment, int64, error)
	GetEquipmentById(ctx context.Context, id int) (*entity.Equipment, error)
	PatchEquipment(
		ctx context.Context,
		id int,
		name, serialNumber, state, description *string,
		categoryId, locationId *int,
		photo *entity.EquipmentPhoto,
	) (*entity.Equipment, error)
	DeleteEquipment(ctx context.Context, id int) error
}

type EquipmentHandler struct {
	service   equipmentService
	validator validatorService
}

func NewEquipmentHandler(service equipmentService, validator validatorService) *EquipmentHandler {
	return &EquipmentHandler{service: service, validator: validator}
}

// CreateEquipment
// @Summary      Создать оборудование
// @Description  Создаёт оборудование и присваивает ему инвентарный номер. Запрос без файла также можно отправить как JSON.
// @Tags         equipments
// @Accept       mpfd
// @Produce      json
// @Param        request  formData  dto.EquipmentRequest  true   "Данные нового оборудования"
// @Param        image    formData  file                  false  "Фото до 5 МиБ"
// @Success      201  {object}  dto.EquipmentResponse
// @Failure      400  {object}  dto.ErrorResponse "Некорректные данные запроса"
// @Failure      401  {object}  dto.ErrorResponse "Отсутствует действительный токен авторизации"
// @Failure      408  {object}  dto.ErrorResponse "Контекст запроса отменён"
// @Failure      409  {object}  dto.ErrorResponse "Нарушено ограничение уникальности или отсутствует указанная категория либо локация"
// @Failure      413  {object}  dto.ErrorResponse "Размер фото превышает 5 МБ"
// @Failure      500  {object}  dto.ErrorResponse "Внутренняя ошибка сервера"
// @Failure      503  {object}  dto.ErrorResponse "Хранилище фотографий недоступно"
// @Failure      504  {object}  dto.ErrorResponse "Истекло время выполнения запроса"
// @Security     BearerAuth
// @Router       /equipments [post]
func (h *EquipmentHandler) CreateEquipment(c echo.Context) error {
	var request dto.EquipmentRequest
	photo, err := bindEquipmentRequest(c, &request, &request.Image)
	if err != nil {
		return h.validator.ValidateError(c, err)
	}

	if err = h.validator.ValidateRequest(request); err != nil {
		return h.validator.ValidateError(c, err)
	}

	equipment, err := h.service.CreateEquipment(
		c.Request().Context(),
		request.Name,
		request.SerialNumber,
		request.State,
		request.Description,
		request.CategoryId,
		request.LocationId,
		photo,
	)
	if err != nil {
		return h.validator.ValidateError(c, err)
	}

	return c.JSON(http.StatusCreated, equipmentResponse(c, *equipment))
}

// GetAllEquipment
// @Summary      Список оборудования
// @Tags         equipments
// @Produce      json
// @Param        name              query  string  false  "Часть названия без учёта регистра"
// @Param        inventory_number  query  string  false  "Часть инвентарного номера без учёта регистра"
// @Param        state             query  string  false  "Состояние оборудования (точное совпадение)"
// @Param        location_id       query  int     false  "ID помещения"
// @Param        page              query  int     false  "Номер страницы" default(1)
// @Param        limit             query  int     false  "Размер страницы" default(20)
// @Success      200  {object}  dto.EquipmentListResponse
// @Failure      400  {object}  dto.ErrorResponse "Некорректные данные запроса"
// @Failure      401  {object}  dto.ErrorResponse "Отсутствует действительный токен авторизации"
// @Failure      408  {object}  dto.ErrorResponse "Контекст запроса отменён"
// @Failure      500  {object}  dto.ErrorResponse "Внутренняя ошибка сервера"
// @Failure      503  {object}  dto.ErrorResponse "Хранилище фотографий недоступно"
// @Failure      504  {object}  dto.ErrorResponse "Истекло время выполнения запроса"
// @Security     BearerAuth
// @Router       /equipments [get]
func (h *EquipmentHandler) GetAllEquipment(c echo.Context) error {
	page, limit := h.validator.GetPageAndLimit(c)
	filter := entity.EquipmentFilter{
		Name:            strings.TrimSpace(c.QueryParam("name")),
		InventoryNumber: strings.TrimSpace(c.QueryParam("inventory_number")),
		State:           strings.TrimSpace(c.QueryParam("state")),
		Page:            page,
		Limit:           limit,
	}
	if c.QueryParams().Has("location_id") {
		locationId, err := strconv.Atoi(c.QueryParam("location_id"))
		if err != nil || locationId < 1 {
			return h.validator.ValidateError(c, errs.ErrInvalidValue)
		}
		filter.LocationId = locationId
	}

	items, total, err := h.service.GetAllEquipment(c.Request().Context(), filter)
	if err != nil {
		return h.validator.ValidateError(c, err)
	}
	response := make([]dto.EquipmentResponse, 0, len(items))
	for _, item := range items {
		response = append(response, equipmentResponse(c, item))
	}
	return c.JSON(http.StatusOK, dto.EquipmentListResponse{Items: response, Total: int(total)})
}

// GetEquipmentById
// @Summary      Получить оборудование
// @Tags         equipments
// @Produce      json
// @Param        id   path      int  true  "ID оборудования"
// @Success      200  {object}  dto.EquipmentResponse
// @Failure      400  {object}  dto.ErrorResponse "Некорректные данные запроса"
// @Failure      401  {object}  dto.ErrorResponse "Отсутствует действительный токен авторизации"
// @Failure      404  {object}  dto.ErrorResponse "Оборудование не найдено"
// @Failure      408  {object}  dto.ErrorResponse "Контекст запроса отменён"
// @Failure      500  {object}  dto.ErrorResponse "Внутренняя ошибка сервера"
// @Failure      503  {object}  dto.ErrorResponse "Хранилище фотографий недоступно"
// @Failure      504  {object}  dto.ErrorResponse "Истекло время выполнения запроса"
// @Security     BearerAuth
// @Router       /equipments/{id} [get]
func (h *EquipmentHandler) GetEquipmentById(c echo.Context) error {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		return h.validator.ValidateError(c, errs.ErrInvalidValue)
	}

	equipment, err := h.service.GetEquipmentById(c.Request().Context(), id)
	if err != nil {
		return h.validator.ValidateError(c, err)
	}
	return c.JSON(http.StatusOK, equipmentResponse(c, *equipment))
}

// PatchEquipment
// @Summary      Обновить оборудование
// @Description  Обновляет только переданные поля. Запрос без файла также можно отправить как JSON.
// @Tags         equipments
// @Accept       mpfd
// @Produce      json
// @Param        id       path      int                        true   "ID оборудования"
// @Param        request  formData  dto.EquipmentPatchRequest  false  "Поля для обновления"
// @Param        image    formData  file                       false  "Новое фото до 5 МиБ"
// @Success      200  {object}  dto.EquipmentResponse
// @Failure      400  {object}  dto.ErrorResponse "Некорректные данные запроса"
// @Failure      401  {object}  dto.ErrorResponse "Отсутствует действительный токен авторизации"
// @Failure      404  {object}  dto.ErrorResponse "Оборудование не найдено"
// @Failure      408  {object}  dto.ErrorResponse "Контекст запроса отменён"
// @Failure      409  {object}  dto.ErrorResponse "Нарушено ограничение уникальности или отсутствует указанная категория либо локация"
// @Failure      413  {object}  dto.ErrorResponse "Размер фото превышает 5 МБ"
// @Failure      500  {object}  dto.ErrorResponse "Внутренняя ошибка сервера"
// @Failure      503  {object}  dto.ErrorResponse "Хранилище фотографий недоступно"
// @Failure      504  {object}  dto.ErrorResponse "Истекло время выполнения запроса"
// @Security     BearerAuth
// @Router       /equipments/{id} [patch]
func (h *EquipmentHandler) PatchEquipment(c echo.Context) error {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		return h.validator.ValidateError(c, errs.ErrInvalidValue)
	}

	var request dto.EquipmentPatchRequest
	photo, err := bindEquipmentRequest(c, &request, &request.Image)
	if err != nil {
		return h.validator.ValidateError(c, err)
	}
	if err = h.validator.ValidateRequest(request); err != nil {
		return h.validator.ValidateError(c, err)
	}
	equipment, err := h.service.PatchEquipment(
		c.Request().Context(),
		id,
		request.Name,
		request.SerialNumber,
		request.State,
		request.Description,
		request.CategoryId,
		request.LocationId,
		photo,
	)
	if err != nil {
		return h.validator.ValidateError(c, err)
	}
	return c.JSON(http.StatusOK, equipmentResponse(c, *equipment))
}

// DeleteEquipment
// @Summary      Удалить оборудование
// @Tags         equipments
// @Param        id   path  int  true  "ID оборудования"
// @Success      204  "Оборудование удалено"
// @Failure      400  {object}  dto.ErrorResponse "Некорректные данные запроса"
// @Failure      401  {object}  dto.ErrorResponse "Отсутствует действительный токен авторизации"
// @Failure      404  {object}  dto.ErrorResponse "Оборудование не найдено"
// @Failure      408  {object}  dto.ErrorResponse "Контекст запроса отменён"
// @Failure      500  {object}  dto.ErrorResponse "Внутренняя ошибка сервера"
// @Failure      504  {object}  dto.ErrorResponse "Истекло время выполнения запроса"
// @Security     BearerAuth
// @Router       /equipments/{id} [delete]
func (h *EquipmentHandler) DeleteEquipment(c echo.Context) error {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		return h.validator.ValidateError(c, errs.ErrInvalidValue)
	}

	if err = h.service.DeleteEquipment(c.Request().Context(), id); err != nil {
		return h.validator.ValidateError(c, err)
	}
	return c.NoContent(http.StatusNoContent)
}

func bindEquipmentRequest(c echo.Context, target any, image **multipart.FileHeader) (*entity.EquipmentPhoto, error) {
	request := c.Request()
	mediaType, _, _ := mime.ParseMediaType(request.Header.Get(echo.HeaderContentType))
	if mediaType != echo.MIMEMultipartForm {
		if err := c.Bind(target); err != nil {
			return nil, errs.ErrInvalidJSON
		}
		return nil, nil
	}

	request.Body = http.MaxBytesReader(c.Response(), request.Body, maxMultipartSize)
	if err := request.ParseMultipartForm(maxMultipartSize); err != nil {
		if _, ok := errors.AsType[*http.MaxBytesError](err); ok {
			return nil, errs.ErrEquipmentPhotoTooLarge
		}
		return nil, fmt.Errorf("не удалось прочитать multipart: %w", errs.ErrInvalidValue)
	}
	defer func() { _ = request.MultipartForm.RemoveAll() }()

	if err := c.Bind(target); err != nil {
		return nil, fmt.Errorf("не удалось прочитать поля формы: %w", errs.ErrInvalidValue)
	}
	if len(request.MultipartForm.File["image"]) > 1 {
		return nil, fmt.Errorf("передайте один файл в поле image: %w", errs.ErrInvalidValue)
	}
	if *image == nil {
		return nil, nil
	}
	return readEquipmentPhoto(*image)
}

func readEquipmentPhoto(header *multipart.FileHeader) (*entity.EquipmentPhoto, error) {
	if header.Size > maxEquipmentPhotoSize {
		return nil, errs.ErrEquipmentPhotoTooLarge
	}
	file, err := header.Open()
	if err != nil {
		return nil, fmt.Errorf("не удалось открыть фото: %w", errs.ErrInvalidValue)
	}
	defer func() {
		_ = file.Close()
	}()

	data, err := io.ReadAll(io.LimitReader(file, maxEquipmentPhotoSize+1))
	if err != nil {
		return nil, fmt.Errorf("не удалось прочитать фото: %w", errs.ErrInvalidValue)
	}
	if len(data) > maxEquipmentPhotoSize {
		return nil, errs.ErrEquipmentPhotoTooLarge
	}
	contentType := http.DetectContentType(data)
	if !strings.HasPrefix(contentType, "image/") {
		return nil, fmt.Errorf("поле image должно содержать изображение: %w", errs.ErrInvalidValue)
	}
	return &entity.EquipmentPhoto{Data: data, ContentType: contentType}, nil
}

func equipmentResponse(c echo.Context, item entity.Equipment) dto.EquipmentResponse {
	response := dto.EquipmentResponse{
		Id:              item.Id,
		Name:            item.Name,
		InventoryNumber: item.InventoryNumber,
		SerialNumber:    item.SerialNumber,
		State:           item.State,
		Description:     item.Description,
		CategoryId:      item.CategoryId,
		LocationId:      item.LocationId,
	}
	if item.ImageURL != nil && *item.ImageURL != "" {
		response.ImageURL = *item.ImageURL
		if imageURL, err := url.Parse(response.ImageURL); err == nil && !imageURL.IsAbs() {
			origin := url.URL{Scheme: c.Scheme(), Host: c.Request().Host}
			response.ImageURL = origin.ResolveReference(imageURL).String()
		}
	}
	return response
}
