package repository

import (
	"context"
	"strings"

	"github.com/TwiLightDM/lab-track/internal/entity"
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

func (r *EquipmentRepository) GetAllEquipment(ctx context.Context, filter entity.EquipmentFilter) ([]entity.Equipment, int64, error) {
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

	var total int64
	if err := query.
		Session(&gorm.Session{}).
		Model(&entity.Equipment{}).
		Count(&total).
		Error; err != nil {
		return nil, 0, checkGORMError(err)
	}

	if err := query.Order("id ASC").
		Limit(filter.Limit).
		Offset((filter.Page - 1) * filter.Limit).
		Find(&equipment).Error; err != nil {
		return nil, 0, checkGORMError(err)
	}

	return equipment, total, nil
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

	if err := checkMutationResult(res); err != nil {
		return nil, err
	}

	return equipment, nil
}

func (r *EquipmentRepository) DeleteEquipment(ctx context.Context, id int) error {
	res := r.
		db.
		WithContext(ctx).
		Where("id = ?", id).
		Delete(&entity.Equipment{})

	return checkMutationResult(res)
}
