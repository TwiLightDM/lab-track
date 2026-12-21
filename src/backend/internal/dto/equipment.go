package dto

import "mime/multipart"

type EquipmentRequest struct {
	Name         string                `json:"name" form:"name"  validate:"required,max=255"`
	SerialNumber string                `json:"serial_number" form:"serial_number"  validate:"required,max=100"`
	State        string                `json:"state" form:"state"  validate:"required,oneof=idle in_use maintenance_required in_repair written_off"`
	Description  string                `json:"description" form:"description" validate:"required"`
	CategoryId   int                   `json:"category_id" form:"category_id" validate:"required,gte=1"`
	LocationId   int                   `json:"location_id" form:"location_id" validate:"required,gte=1"`
	Image        *multipart.FileHeader `json:"-" form:"image"`
}

type EquipmentPatchRequest struct {
	Name         *string               `json:"name" form:"name"  validate:"omitempty,max=255"`
	SerialNumber *string               `json:"serial_number" form:"serial_number" validate:"omitempty,max=100"`
	State        *string               `json:"state" form:"state" validate:"omitempty,oneof=idle in_use maintenance_required in_repair written_off"`
	Description  *string               `json:"description" form:"description"`
	CategoryId   *int                  `json:"category_id" form:"category_id" validate:"omitempty,gte=1"`
	LocationId   *int                  `json:"location_id" form:"location_id" validate:"omitempty,gte=1"`
	Image        *multipart.FileHeader `json:"-" form:"image"`
}

type EquipmentResponse struct {
	Id              int    `json:"id"`
	Name            string `json:"name"`
	InventoryNumber string `json:"inventory_number"`
	SerialNumber    string `json:"serial_number"`
	State           string `json:"state"`
	Description     string `json:"description"`
	CategoryId      int    `json:"category_id"`
	LocationId      int    `json:"location_id"`
	ImageURL        string `json:"image_url,omitempty"`
}

type EquipmentListResponse struct {
	Items []EquipmentResponse `json:"items"`
	Total int                 `json:"total"`
}
