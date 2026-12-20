package repository

import (
	"context"
	"strings"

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
	if err := r.db.WithContext(ctx).
		Raw("SELECT nextval(pg_get_serial_sequence('equipments', 'id'))").
		Row().Scan(&id); err != nil {
		return 0, checkGORMError(err)
	}

	return id, nil
}

func (r *EquipmentRepository) CreateEquipment(ctx context.Context, equipment *entity.Equipment) error {
	if err := r.db.WithContext(ctx).Create(equipment).Error; err != nil {
		return checkGORMError(err)
	}

	return nil
}

func (r *EquipmentRepository) GetAllEquipment(ctx context.Context, filter entity.EquipmentFilter) ([]entity.Equipment, error) {
	var equipment []entity.Equipment
	query := r.db.WithContext(ctx).Select(
		"id", "name", "inventory_number", "serial_number", "state",
		"description", "category_id", "location_id", "image_url",
	)

	escapePattern := strings.NewReplacer("!", "!!", "%", "!%", "_", "!_")
	if filter.Name != "" {
		query = query.Where("LOWER(name) LIKE LOWER(?) ESCAPE '!'", "%"+escapePattern.Replace(filter.Name)+"%")
	}
	if filter.InventoryNumber != "" {
		query = query.Where("LOWER(inventory_number) LIKE LOWER(?) ESCAPE '!'", "%"+escapePattern.Replace(filter.InventoryNumber)+"%")
	}
	if filter.LocationId != 0 {
		query = query.Where("location_id = ?", filter.LocationId)
	}
	if filter.State != "" {
		query = query.Where("state = ?", filter.State)
	}
	if err := query.Order("id ASC").
		Limit(filter.Limit).
		Offset((filter.Page - 1) * filter.Limit).
		Find(&equipment).Error; err != nil {
		return nil, checkGORMError(err)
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

		return nil, checkGORMError(err)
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
		return nil, checkGORMError(res.Error)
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
		return checkGORMError(res.Error)
	}

	if res.RowsAffected == 0 {
		return errs.ErrEntityNotFound
	}

	return nil
}
