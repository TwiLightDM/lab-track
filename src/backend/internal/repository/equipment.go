package repository

import (
	"context"
	"errors"

	"github.com/TwiLightDM/lab-track/internal/entity"
	errs "github.com/TwiLightDM/lab-track/internal/errors"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

type EquipmentRepository struct {
	db *gorm.DB
}

func NewEquipmentRepository(db *gorm.DB) *EquipmentRepository {
	return &EquipmentRepository{db: db}
}

func (r *EquipmentRepository) ReserveEquipmentID(ctx context.Context) (int, error) {
	var id int
	err := r.db.WithContext(ctx).
		Raw("SELECT nextval(pg_get_serial_sequence('equipments', 'id'))").
		Row().Scan(&id)
	return id, err
}

func (r *EquipmentRepository) CreateEquipment(ctx context.Context, equipment *entity.Equipment) error {
	if err := r.db.WithContext(ctx).Create(equipment).Error; err != nil {
		return equipmentWriteError(err)
	}

	return nil
}

func (r *EquipmentRepository) GetAllEquipment(ctx context.Context) ([]entity.Equipment, error) {
	var equipment []entity.Equipment

	if err := r.
		db.
		WithContext(ctx).
		Find(&equipment).
		Error; err != nil {
		return nil, err
	}

	return equipment, nil
}

func (r *EquipmentRepository) GetEquipmentById(ctx context.Context, id int) (*entity.Equipment, error) {
	var equipment entity.Equipment

	if err := r.
		db.
		WithContext(ctx).
		Where("id = ?", id).
		First(&equipment).
		Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, errs.ErrEntityNotFound
		}

		return nil, err
	}

	return &equipment, nil
}

func (r *EquipmentRepository) PatchEquipment(ctx context.Context, id int, updates map[string]any) (*entity.Equipment, error) {
	equipment := &entity.Equipment{}

	res := r.
		db.
		WithContext(ctx).
		Model(equipment).
		Clauses(clause.Returning{}).
		Where("id = ?", id).
		Updates(updates)

	if res.Error != nil {
		return nil, equipmentWriteError(res.Error)
	}
	if res.RowsAffected == 0 {
		return nil, errs.ErrEntityNotFound
	}

	return equipment, nil
}

func (r *EquipmentRepository) DeleteEquipment(ctx context.Context, id int) error {
	res := r.
		db.
		WithContext(ctx).
		Where("id = ?", id).
		Delete(&entity.Equipment{})

	if res.Error != nil {
		return equipmentWriteError(res.Error)
	}
	if res.RowsAffected == 0 {
		return errs.ErrEntityNotFound
	}

	return nil
}

func equipmentWriteError(err error) error {
	switch {
	case errors.Is(err, gorm.ErrDuplicatedKey):
		return errs.ErrDuplicatedKey
	case errors.Is(err, gorm.ErrForeignKeyViolated):
		return errs.ErrForeignKeyViolated
	default:
		return err
	}
}
