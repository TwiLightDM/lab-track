package entity

import (
	"time"

	"gorm.io/gorm"
)

type EquipmentCategory struct {
	Id          int
	Name        string
	Description string
	CreatedAt   time.Time
	UpdatedAt   time.Time
	DeletedAt   gorm.DeletedAt
}
