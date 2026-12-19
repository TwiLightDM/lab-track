package repository

import (
	"context"
	"errors"

	"github.com/TwiLightDM/lab-track/internal/entity"
	errs "github.com/TwiLightDM/lab-track/internal/errors"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

type LocationRepository struct {
	db *gorm.DB
}

func NewLocationRepository(db *gorm.DB) *LocationRepository {
	return &LocationRepository{db: db}
}

func (r *LocationRepository) CreateLocation(ctx context.Context, item *entity.Location) error {
	err := r.db.WithContext(ctx).Create(item).Error
	if errors.Is(err, gorm.ErrDuplicatedKey) {
		return errs.ErrDuplicatedKey
	}

	return err
}

func (r *LocationRepository) GetAllLocations(ctx context.Context) ([]entity.Location, error) {
	var items []entity.Location
	if err := r.db.WithContext(ctx).Order("id").Find(&items).Error; err != nil {
		return nil, err
	}
	return items, nil
}

func (r *LocationRepository) GetLocationById(ctx context.Context, id int) (*entity.Location, error) {
	var item entity.Location
	if err := r.db.WithContext(ctx).First(&item, id).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, errs.ErrEntityNotFound
		}
		return nil, err
	}
	return &item, nil
}

func (r *LocationRepository) PatchLocation(ctx context.Context, id int, updates map[string]any) (*entity.Location, error) {
	var item entity.Location
	res := r.db.WithContext(ctx).Model(&item).
		Clauses(clause.Returning{}).
		Where("id = ?", id).
		Updates(updates)
	if errors.Is(res.Error, gorm.ErrDuplicatedKey) {
		return nil, errs.ErrDuplicatedKey
	}
	if res.Error != nil {
		return nil, res.Error
	}
	if res.RowsAffected == 0 {
		return nil, errs.ErrEntityNotFound
	}
	return &item, nil
}

func (r *LocationRepository) DeleteLocation(ctx context.Context, id int) error {
	res := r.db.WithContext(ctx).Delete(&entity.Location{}, id)
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return errs.ErrEntityNotFound
	}
	return nil
}
