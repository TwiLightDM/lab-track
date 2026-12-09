package service_test

import (
	"context"
	"errors"
	"testing"

	"github.com/TwiLightDM/lab-track/internal/entity"
	errs "github.com/TwiLightDM/lab-track/internal/errors"
	"github.com/TwiLightDM/lab-track/internal/mocks"
	"github.com/TwiLightDM/lab-track/internal/service"
	"github.com/stretchr/testify/mock"
	"github.com/stretchr/testify/require"
)

func TestLocationService_CreateLocation(t *testing.T) {
	tests := []struct {
		name    string
		wantErr error
	}{
		{name: "success"},
		{name: "duplicate", wantErr: errs.ErrDuplicatedKey},
		{name: "repository error", wantErr: errors.New("database error")},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctx := context.Background()
			repo := mocks.NewMockLocationRepository(t)
			svc := service.NewLocationService(repo)
			expected := entity.Location{Address: "Main Street 1", Room: 101}
			repo.EXPECT().CreateLocation(ctx, mock.Anything).
				Run(func(_ context.Context, item *entity.Location) {
					require.Equal(t, expected, *item)
					if tt.wantErr == nil {
						item.Id = 42
					}
				}).Return(tt.wantErr).Once()

			item, err := svc.CreateLocation(ctx, "Main Street 1", 101)
			requireServiceError(t, err, tt.wantErr, "")
			if tt.wantErr != nil {
				require.Nil(t, item)
				return
			}
			expected.Id = 42
			require.Equal(t, &expected, item)
		})
	}
}

func TestLocationService_GetAllLocations(t *testing.T) {
	tests := []struct {
		name    string
		items   []entity.Location
		wantErr error
	}{
		{name: "empty list", items: []entity.Location{}},
		{name: "records exist", items: []entity.Location{{Id: 42, Address: "Main Street 1", Room: 101, IsActive: true}}},
		{name: "repository error", wantErr: errors.New("database error")},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctx := context.Background()
			repo := mocks.NewMockLocationRepository(t)
			svc := service.NewLocationService(repo)
			repo.EXPECT().GetAllLocations(ctx).Return(tt.items, tt.wantErr).Once()

			items, err := svc.GetAllLocations(ctx)
			requireServiceError(t, err, tt.wantErr, "")
			require.Equal(t, tt.items, items)
		})
	}
}

func TestLocationService_GetLocationById(t *testing.T) {
	tests := []struct {
		name    string
		item    *entity.Location
		wantErr error
	}{
		{name: "success", item: &entity.Location{Id: 42, Address: "Main Street 1", Room: 101, IsActive: true}},
		{name: "not found", wantErr: errs.ErrEntityNotFound},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctx := context.Background()
			repo := mocks.NewMockLocationRepository(t)
			svc := service.NewLocationService(repo)
			repo.EXPECT().GetLocationById(ctx, 42).Return(tt.item, tt.wantErr).Once()

			item, err := svc.GetLocationById(ctx, 42)
			requireServiceError(t, err, tt.wantErr, "")
			require.Equal(t, tt.item, item)
		})
	}
}

func TestLocationService_PatchLocation(t *testing.T) {
	tests := []struct {
		name     string
		address  *string
		room     *int
		isActive *bool
		updates  map[string]any
		wantErr  error
	}{
		{name: "no fields", wantErr: errs.ErrNoFieldsProvided},
		{name: "update address and room", address: new("Main Street 2"), room: new(102), updates: map[string]any{"address": "Main Street 2", "room": 102}},
		{name: "deactivate", isActive: new(false), updates: map[string]any{"is_active": false}},
		{name: "not found", room: new(102), updates: map[string]any{"room": 102}, wantErr: errs.ErrEntityNotFound},
		{name: "duplicate", room: new(101), updates: map[string]any{"room": 101}, wantErr: errs.ErrDuplicatedKey},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctx := context.Background()
			repo := mocks.NewMockLocationRepository(t)
			svc := service.NewLocationService(repo)
			var expected *entity.Location
			if tt.wantErr == nil {
				expected = &entity.Location{Id: 42}
			}
			if tt.updates != nil {
				repo.EXPECT().PatchLocation(ctx, 42, tt.updates).Return(expected, tt.wantErr).Once()
			}

			item, err := svc.PatchLocation(ctx, 42, tt.address, tt.room, tt.isActive)
			requireServiceError(t, err, tt.wantErr, "")
			require.Equal(t, expected, item)
		})
	}
}

func TestLocationService_DeleteLocation(t *testing.T) {
	tests := []struct {
		name    string
		wantErr error
	}{
		{name: "success"},
		{name: "not found", wantErr: errs.ErrEntityNotFound},
		{name: "repository error", wantErr: errors.New("database error")},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctx := context.Background()
			repo := mocks.NewMockLocationRepository(t)
			svc := service.NewLocationService(repo)
			repo.EXPECT().DeleteLocation(ctx, 42).Return(tt.wantErr).Once()

			requireServiceError(t, svc.DeleteLocation(ctx, 42), tt.wantErr, "")
		})
	}
}
