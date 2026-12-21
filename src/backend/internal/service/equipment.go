package service

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"io"
	"strconv"
	"strings"
	"time"

	"github.com/TwiLightDM/lab-track/internal/entity"
	errs "github.com/TwiLightDM/lab-track/internal/errors"
	"github.com/google/uuid"
)

type EquipmentRepository interface {
	ReserveEquipmentID(ctx context.Context) (int, error)
	CreateEquipment(ctx context.Context, equipment *entity.Equipment) error
	GetAllEquipment(ctx context.Context, filter entity.EquipmentFilter) ([]entity.Equipment, int64, error)
	GetEquipmentById(ctx context.Context, id int) (*entity.Equipment, error)
	PatchEquipment(ctx context.Context, id int, updates map[string]any) (*entity.Equipment, error)
	DeleteEquipment(ctx context.Context, id int) error
}

type EquipmentPhotoStorage interface {
	Put(ctx context.Context, key string, reader io.Reader, size int64, contentType string) error
	Remove(ctx context.Context, key string) error
	PhotoURL(ctx context.Context, key string) (string, error)
}

type EquipmentService struct {
	repository EquipmentRepository
	storage    EquipmentPhotoStorage
}

func NewEquipmentService(repository EquipmentRepository, storage EquipmentPhotoStorage) *EquipmentService {
	return &EquipmentService{repository: repository, storage: storage}
}

func (s *EquipmentService) CreateEquipment(
	ctx context.Context,
	name, serialNumber, state, description string,
	categoryId, locationId int,
	photo *entity.EquipmentPhoto,
) (*entity.Equipment, error) {
	equipment := entity.Equipment{
		Name:            name,
		InventoryNumber: uuid.New().String(),
		SerialNumber:    serialNumber,
		State:           state,
		Description:     description,
		CategoryId:      categoryId,
		LocationId:      locationId,
	}
	if photo != nil {
		if s.storage == nil {
			return nil, errs.ErrEquipmentStorageUnavailable
		}
		id, err := s.repository.ReserveEquipmentID(ctx)
		if err != nil {
			return nil, err
		}
		key, link, err := s.uploadEquipmentPhoto(ctx, id, photo)
		if err != nil {
			return nil, err
		}
		equipment.Id = id
		equipment.ImageURL = &key
		if err := s.repository.CreateEquipment(ctx, &equipment); err != nil {
			return nil, s.rollbackEquipmentPhoto(ctx, key, err)
		}
		equipment.ImageURL = &link
		return &equipment, nil
	}
	if err := s.repository.CreateEquipment(ctx, &equipment); err != nil {
		return nil, err
	}
	return &equipment, nil
}

func (s *EquipmentService) GetAllEquipment(ctx context.Context, filter entity.EquipmentFilter) ([]entity.Equipment, int64, error) {
	items, total, err := s.repository.GetAllEquipment(ctx, filter)
	if err != nil {
		return nil, 0, err
	}
	for i := range items {
		if err = s.setEquipmentPhotoURL(ctx, &items[i]); err != nil {
			return nil, 0, err
		}
	}
	return items, total, nil
}

func (s *EquipmentService) GetEquipmentById(ctx context.Context, id int) (*entity.Equipment, error) {
	equipment, err := s.repository.GetEquipmentById(ctx, id)
	if err != nil {
		return nil, err
	}
	if err = s.setEquipmentPhotoURL(ctx, equipment); err != nil {
		return nil, err
	}
	return equipment, nil
}

func (s *EquipmentService) PatchEquipment(
	ctx context.Context,
	id int,
	name, serialNumber, state, description *string,
	categoryId, locationId *int,
	photo *entity.EquipmentPhoto,
) (*entity.Equipment, error) {
	updates := equipmentFieldUpdates(name, serialNumber, state, description, categoryId, locationId)

	if photo != nil {
		key, link, err := s.uploadEquipmentPhoto(ctx, id, photo)
		if err != nil {
			return nil, err
		}
		updates["image_url"] = key
		equipment, err := s.repository.PatchEquipment(ctx, id, updates)
		if err != nil {
			return nil, s.rollbackEquipmentPhoto(ctx, key, err)
		}
		equipment.ImageURL = &link
		return equipment, nil
	}

	if len(updates) == 0 {
		return nil, errs.ErrNoFieldsProvided
	}

	equipment, err := s.repository.PatchEquipment(ctx, id, updates)
	if err != nil {
		return nil, err
	}
	if err = s.setEquipmentPhotoURL(ctx, equipment); err != nil {
		return nil, err
	}
	return equipment, nil
}

func equipmentFieldUpdates(name, serialNumber, state, description *string, categoryId, locationId *int) map[string]any {
	updates := make(map[string]any)
	if name != nil {
		updates["name"] = *name
	}
	if serialNumber != nil {
		updates["serial_number"] = *serialNumber
	}
	if state != nil {
		updates["state"] = *state
	}
	if description != nil {
		updates["description"] = *description
	}
	if categoryId != nil {
		updates["category_id"] = *categoryId
	}
	if locationId != nil {
		updates["location_id"] = *locationId
	}
	return updates
}

func (s *EquipmentService) uploadEquipmentPhoto(ctx context.Context, id int, photo *entity.EquipmentPhoto) (string, string, error) {
	if s.storage == nil {
		return "", "", errs.ErrEquipmentStorageUnavailable
	}
	key := equipmentPhotoPrefix(id) + "/" + uuid.New().String()
	if err := s.storage.Put(ctx, key, bytes.NewReader(photo.Data), int64(len(photo.Data)), photo.ContentType); err != nil {
		return "", "", fmt.Errorf("%w: %w", errs.ErrEquipmentStorageUnavailable, err)
	}

	link, err := s.storage.PhotoURL(ctx, key)
	if err != nil {
		return "", "", s.rollbackEquipmentPhoto(ctx, key, fmt.Errorf("%w: %w", errs.ErrEquipmentStorageUnavailable, err))
	}
	return key, link, nil
}

func (s *EquipmentService) rollbackEquipmentPhoto(ctx context.Context, key string, cause error) error {
	cleanupCtx, cancel := context.WithTimeout(context.WithoutCancel(ctx), 5*time.Second)
	defer cancel()
	if err := s.storage.Remove(cleanupCtx, key); err != nil {
		return errors.Join(cause, fmt.Errorf("не удалось удалить загруженное фото из MinIO: %w", err))
	}
	return cause
}

func (s *EquipmentService) setEquipmentPhotoURL(ctx context.Context, equipment *entity.Equipment) error {
	key := equipmentPhotoObjectKey(equipment)
	if key == "" {
		return nil
	}
	if s.storage == nil {
		return errs.ErrEquipmentStorageUnavailable
	}
	link, err := s.storage.PhotoURL(ctx, key)
	if err != nil {
		return fmt.Errorf("%w: %w", errs.ErrEquipmentStorageUnavailable, err)
	}
	equipment.ImageURL = &link
	return nil
}

func equipmentPhotoObjectKey(equipment *entity.Equipment) string {
	if equipment.ImageURL == nil {
		return ""
	}
	prefix := equipmentPhotoPrefix(equipment.Id)
	stored := *equipment.ImageURL
	if stored == "/api/v1/"+prefix+"/image" {
		return prefix
	}
	name, ok := strings.CutPrefix(stored, prefix+"/")
	if !ok {
		return ""
	}
	id, err := uuid.Parse(name)
	if err != nil || id.String() != name {
		return ""
	}
	return stored
}

func equipmentPhotoPrefix(id int) string {
	return "equipment/" + strconv.Itoa(id)
}

func (s *EquipmentService) DeleteEquipment(ctx context.Context, id int) error {
	return s.repository.DeleteEquipment(ctx, id)
}
