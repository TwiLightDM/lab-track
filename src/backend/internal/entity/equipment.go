package entity

import (
	"time"

	"gorm.io/gorm"
)

type Equipment struct {
	Id              int
	Name            string
	InventoryNumber string
	SerialNumber    string
	State           string
	Description     string
	CategoryId      int
	LocationId      int
	ImageURL        *string
	CreatedAt       time.Time
	UpdatedAt       time.Time
	DeletedAt       gorm.DeletedAt
}

func (Equipment) TableName() string {
	return "equipments"
}

type EquipmentFilter struct {
	Name            string
	InventoryNumber string
	LocationId      int
	State           string
	Page            int
	Limit           int
}

type EquipmentPhoto struct {
	Data        []byte
	ContentType string
}
