package repository

import (
	"context"

	"github.com/TwiLightDM/lab-track/internal/entity"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

type EquipmentCategoryRepository struct {
	db *gorm.DB
}

func NewEquipmentCategoryRepository(db *gorm.DB) *EquipmentCategoryRepository {
	return &EquipmentCategoryRepository{db: db}
}

func (r *EquipmentCategoryRepository) CreateEquipmentCategory(ctx context.Context, item *entity.EquipmentCategory) error {
	if err := r.db.WithContext(ctx).Create(item).Error; err != nil {
		return checkGORMError(err)
	}

	return nil
}

func (r *EquipmentCategoryRepository) GetAllEquipmentCategories(ctx context.Context) ([]entity.EquipmentCategory, error) {
	var items []entity.EquipmentCategory

	if err := r.
		db.
		WithContext(ctx).
		Order("id").
		Find(&items).
		Error; err != nil {
		return nil, checkGORMError(err)
	}

	return items, nil
}

func (r *EquipmentCategoryRepository) GetEquipmentCategoryById(ctx context.Context, id int) (*entity.EquipmentCategory, error) {
	var item entity.EquipmentCategory

	if err := r.
		db.
		WithContext(ctx).
		Where("id = ?", id).
		First(&item).
		Error; err != nil {
		return nil, checkGORMError(err)
	}

	return &item, nil
}

func (r *EquipmentCategoryRepository) PatchEquipmentCategory(ctx context.Context, id int, updates map[string]any) (*entity.EquipmentCategory, error) {
	var item entity.EquipmentCategory
	res := r.db.WithContext(ctx).Model(&item).
		Clauses(clause.Returning{}).
		Where("id = ?", id).
		Updates(updates)

	if err := checkMutationResult(res); err != nil {
		return nil, err
	}

	return &item, nil
}

func (r *EquipmentCategoryRepository) DeleteEquipmentCategory(ctx context.Context, id int) error {
	res := r.
		db.
		WithContext(ctx).
		Where("id = ?", id).
		Delete(&entity.EquipmentCategory{})

	return checkMutationResult(res)
}
