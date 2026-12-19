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

func TestEquipmentCategoryService_CreateEquipmentCategory(t *testing.T) {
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
			repo := mocks.NewMockEquipmentCategoryRepository(t)
			svc := service.NewEquipmentCategoryService(repo)
			expected := entity.EquipmentCategory{Name: "Microscopes", Description: "Optical"}
			repo.EXPECT().CreateEquipmentCategory(ctx, mock.Anything).
				Run(func(_ context.Context, item *entity.EquipmentCategory) {
					require.Equal(t, expected, *item)
					if tt.wantErr == nil {
						item.Id = 42
					}
				}).Return(tt.wantErr).Once()

			item, err := svc.CreateEquipmentCategory(ctx, "Microscopes", "Optical")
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

func TestEquipmentCategoryService_GetAllEquipmentCategories(t *testing.T) {
	tests := []struct {
		name    string
		items   []entity.EquipmentCategory
		wantErr error
	}{
		{name: "empty list", items: []entity.EquipmentCategory{}},
		{name: "records exist", items: []entity.EquipmentCategory{{Id: 42, Name: "Microscopes", Description: "Optical"}}},
		{name: "repository error", wantErr: errors.New("database error")},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctx := context.Background()
			repo := mocks.NewMockEquipmentCategoryRepository(t)
			svc := service.NewEquipmentCategoryService(repo)
			repo.EXPECT().GetAllEquipmentCategories(ctx).Return(tt.items, tt.wantErr).Once()

			items, err := svc.GetAllEquipmentCategories(ctx)
			requireServiceError(t, err, tt.wantErr, "")
			require.Equal(t, tt.items, items)
		})
	}
}

func TestEquipmentCategoryService_GetEquipmentCategoryById(t *testing.T) {
	tests := []struct {
		name    string
		item    *entity.EquipmentCategory
		wantErr error
	}{
		{name: "success", item: &entity.EquipmentCategory{Id: 42, Name: "Microscopes", Description: "Optical"}},
		{name: "not found", wantErr: errs.ErrEntityNotFound},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctx := context.Background()
			repo := mocks.NewMockEquipmentCategoryRepository(t)
			svc := service.NewEquipmentCategoryService(repo)
			repo.EXPECT().GetEquipmentCategoryById(ctx, 42).Return(tt.item, tt.wantErr).Once()

			item, err := svc.GetEquipmentCategoryById(ctx, 42)
			requireServiceError(t, err, tt.wantErr, "")
			require.Equal(t, tt.item, item)
		})
	}
}

func TestEquipmentCategoryService_PatchEquipmentCategory(t *testing.T) {
	tests := []struct {
		name         string
		categoryName *string
		description  *string
		updates      map[string]any
		wantErr      error
	}{
		{name: "no fields", wantErr: errs.ErrNoFieldsProvided},
		{name: "update name", categoryName: new("Lenses"), updates: map[string]any{"name": "Lenses"}},
		{name: "clear description", description: new(""), updates: map[string]any{"description": ""}},
		{name: "not found", description: new("Optical"), updates: map[string]any{"description": "Optical"}, wantErr: errs.ErrEntityNotFound},
		{name: "duplicate", categoryName: new("Scales"), updates: map[string]any{"name": "Scales"}, wantErr: errs.ErrDuplicatedKey},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctx := context.Background()
			repo := mocks.NewMockEquipmentCategoryRepository(t)
			svc := service.NewEquipmentCategoryService(repo)
			var expected *entity.EquipmentCategory
			if tt.wantErr == nil {
				expected = &entity.EquipmentCategory{Id: 42}
			}
			if tt.updates != nil {
				repo.EXPECT().PatchEquipmentCategory(ctx, 42, tt.updates).Return(expected, tt.wantErr).Once()
			}

			item, err := svc.PatchEquipmentCategory(ctx, 42, tt.categoryName, tt.description)
			requireServiceError(t, err, tt.wantErr, "")
			require.Equal(t, expected, item)
		})
	}
}

func TestEquipmentCategoryService_DeleteEquipmentCategory(t *testing.T) {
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
			repo := mocks.NewMockEquipmentCategoryRepository(t)
			svc := service.NewEquipmentCategoryService(repo)
			repo.EXPECT().DeleteEquipmentCategory(ctx, 42).Return(tt.wantErr).Once()

			requireServiceError(t, svc.DeleteEquipmentCategory(ctx, 42), tt.wantErr, "")
		})
	}
}
