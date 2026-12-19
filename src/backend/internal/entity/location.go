package entity

import (
	"time"

	"gorm.io/gorm"
)

type Location struct {
	Id        int
	Address   string
	Room      int
	IsActive  bool
	CreatedAt time.Time
	UpdatedAt time.Time
	DeletedAt gorm.DeletedAt
}
