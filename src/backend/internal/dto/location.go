package dto

type LocationRequest struct {
	Address string `json:"address" validate:"required,max=255"`
	Room    int    `json:"room" validate:"required,gte=1"`
}

type PatchLocationRequest struct {
	Address  *string `json:"address" validate:"omitempty,min=1,max=255"`
	Room     *int    `json:"room" validate:"omitempty,gte=1"`
	IsActive *bool   `json:"is_active"`
}

type LocationResponse struct {
	Id       int    `json:"id"`
	Address  string `json:"address"`
	Room     int    `json:"room"`
	IsActive bool   `json:"is_active"`
}
