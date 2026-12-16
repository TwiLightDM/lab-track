package service

import (
	"context"

	"github.com/TwiLightDM/lab-track/internal/entity"
	errs "github.com/TwiLightDM/lab-track/internal/errors"
)

type LocationRepository interface {
	CreateLocation(ctx context.Context, item *entity.Location) error
	GetAllLocations(ctx context.Context) ([]entity.Location, error)
	GetLocationById(ctx context.Context, id int) (*entity.Location, error)
	PatchLocation(ctx context.Context, id int, updates map[string]any) (*entity.Location, error)
	DeleteLocation(ctx context.Context, id int) error
}

type LocationService struct {
	repository LocationRepository
}

func NewLocationService(repository LocationRepository) *LocationService {
	return &LocationService{repository: repository}
}

func (s *LocationService) CreateLocation(ctx context.Context, address string, room int) (*entity.Location, error) {
	item := entity.Location{
		Address: address,
		Room:    room,
	}

	if err := s.repository.CreateLocation(ctx, &item); err != nil {
		return nil, err
	}

	return &item, nil
}

func (s *LocationService) GetAllLocations(ctx context.Context) ([]entity.Location, error) {
	return s.repository.GetAllLocations(ctx)
}

func (s *LocationService) GetLocationById(ctx context.Context, id int) (*entity.Location, error) {
	return s.repository.GetLocationById(ctx, id)
}

func (s *LocationService) PatchLocation(ctx context.Context, id int, address *string, room *int, isActive *bool) (*entity.Location, error) {
	updates := make(map[string]any)
	if address != nil {
		updates["address"] = *address
	}
	if room != nil {
		updates["room"] = *room
	}
	if isActive != nil {
		updates["is_active"] = *isActive
	}

	if len(updates) == 0 {
		return nil, errs.ErrNoFieldsProvided
	}

	return s.repository.PatchLocation(ctx, id, updates)
}

func (s *LocationService) DeleteLocation(ctx context.Context, id int) error {
	return s.repository.DeleteLocation(ctx, id)
}
