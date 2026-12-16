package service

import (
	"context"

	"github.com/TwiLightDM/lab-track/internal/entity"
	errs "github.com/TwiLightDM/lab-track/internal/errors"
)

type EquipmentCategoryRepository interface {
	CreateEquipmentCategory(ctx context.Context, item *entity.EquipmentCategory) error
	GetAllEquipmentCategories(ctx context.Context) ([]entity.EquipmentCategory, error)
	GetEquipmentCategoryById(ctx context.Context, id int) (*entity.EquipmentCategory, error)
	PatchEquipmentCategory(ctx context.Context, id int, updates map[string]any) (*entity.EquipmentCategory, error)
	DeleteEquipmentCategory(ctx context.Context, id int) error
}

type EquipmentCategoryService struct {
	repository EquipmentCategoryRepository
}

func NewEquipmentCategoryService(repository EquipmentCategoryRepository) *EquipmentCategoryService {
	return &EquipmentCategoryService{repository: repository}
}

func (s *EquipmentCategoryService) CreateEquipmentCategory(ctx context.Context, name, description string) (*entity.EquipmentCategory, error) {
	item := entity.EquipmentCategory{
		Name:        name,
		Description: description,
	}

	if err := s.repository.CreateEquipmentCategory(ctx, &item); err != nil {
		return nil, err
	}

	return &item, nil
}

func (s *EquipmentCategoryService) GetAllEquipmentCategories(ctx context.Context) ([]entity.EquipmentCategory, error) {
	return s.repository.GetAllEquipmentCategories(ctx)
}

func (s *EquipmentCategoryService) GetEquipmentCategoryById(ctx context.Context, id int) (*entity.EquipmentCategory, error) {
	return s.repository.GetEquipmentCategoryById(ctx, id)
}

func (s *EquipmentCategoryService) PatchEquipmentCategory(ctx context.Context, id int, name, description *string) (*entity.EquipmentCategory, error) {
	updates := make(map[string]any)
	if name != nil {
		updates["name"] = *name
	}
	if description != nil {
		updates["description"] = *description
	}

	if len(updates) == 0 {
		return nil, errs.ErrNoFieldsProvided
	}

	return s.repository.PatchEquipmentCategory(ctx, id, updates)
}

func (s *EquipmentCategoryService) DeleteEquipmentCategory(ctx context.Context, id int) error {
	return s.repository.DeleteEquipmentCategory(ctx, id)
}
