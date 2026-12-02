package repository_test

import (
	"context"
	"testing"

	"github.com/TwiLightDM/lab-track/internal/entity"
	errs "github.com/TwiLightDM/lab-track/internal/errors"
	"github.com/TwiLightDM/lab-track/internal/repository"
	"github.com/glebarez/sqlite"
	"github.com/stretchr/testify/require"
	"gorm.io/gorm"
)

func setupEquipmentCategoryRepository(t *testing.T) (*repository.EquipmentCategoryRepository, *gorm.DB) {
	t.Helper()

	db, err := gorm.Open(sqlite.Open(":memory:"), &gorm.Config{TranslateError: true})
	require.NoError(t, err)
	sqlDB, err := db.DB()
	require.NoError(t, err)
	sqlDB.SetMaxOpenConns(1)
	t.Cleanup(func() { require.NoError(t, sqlDB.Close()) })
	require.NoError(t, db.AutoMigrate(&entity.EquipmentCategory{}))
	require.NoError(t, db.Exec("CREATE UNIQUE INDEX equipment_categories_name_uniq ON equipment_categories (name)").Error)
	return repository.NewEquipmentCategoryRepository(db), db
}

func createTestEquipmentCategory(t *testing.T, repo *repository.EquipmentCategoryRepository) *entity.EquipmentCategory {
	t.Helper()

	item := &entity.EquipmentCategory{Name: "Microscopes", Description: "Optical"}
	require.NoError(t, repo.CreateEquipmentCategory(context.Background(), item))
	return item
}

func TestEquipmentCategoryRepository_CreateEquipmentCategory(t *testing.T) {
	tests := []struct {
		name      string
		duplicate bool
		wantErr   error
	}{
		{name: "success"},
		{name: "duplicate", duplicate: true, wantErr: errs.ErrDuplicatedKey},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctx := context.Background()
			repo, _ := setupEquipmentCategoryRepository(t)
			if tt.duplicate {
				createTestEquipmentCategory(t, repo)
			}
			item := &entity.EquipmentCategory{Name: "Microscopes", Description: "Optical"}
			err := repo.CreateEquipmentCategory(ctx, item)
			if tt.wantErr != nil {
				require.ErrorIs(t, err, tt.wantErr)
				return
			}
			require.NoError(t, err)
			require.NotZero(t, item.Id)
			saved, err := repo.GetEquipmentCategoryById(ctx, item.Id)
			require.NoError(t, err)
			require.Equal(t, item.Name, saved.Name)
		})
	}
}

func TestEquipmentCategoryRepository_GetAllEquipmentCategories(t *testing.T) {
	tests := []struct {
		name    string
		create  bool
		deleted bool
		count   int
	}{
		{name: "empty list"},
		{name: "record exists", create: true, count: 1},
		{name: "excludes deleted records", create: true, deleted: true},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctx := context.Background()
			repo, _ := setupEquipmentCategoryRepository(t)
			if tt.create {
				item := createTestEquipmentCategory(t, repo)
				if tt.deleted {
					require.NoError(t, repo.DeleteEquipmentCategory(ctx, item.Id))
				}
			}
			items, err := repo.GetAllEquipmentCategories(ctx)
			require.NoError(t, err)
			require.Len(t, items, tt.count)
		})
	}
}

func TestEquipmentCategoryRepository_GetEquipmentCategoryById(t *testing.T) {
	tests := []struct {
		name    string
		create  bool
		deleted bool
		wantErr error
	}{
		{name: "success", create: true},
		{name: "not found", wantErr: errs.ErrEntityNotFound},
		{name: "deleted record", create: true, deleted: true, wantErr: errs.ErrEntityNotFound},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctx := context.Background()
			repo, _ := setupEquipmentCategoryRepository(t)
			id := 999
			if tt.create {
				id = createTestEquipmentCategory(t, repo).Id
			}
			if tt.deleted {
				require.NoError(t, repo.DeleteEquipmentCategory(ctx, id))
			}
			item, err := repo.GetEquipmentCategoryById(ctx, id)
			if tt.wantErr != nil {
				require.ErrorIs(t, err, tt.wantErr)
				require.Nil(t, item)
				return
			}
			require.NoError(t, err)
			require.Equal(t, id, item.Id)
			require.Equal(t, "Microscopes", item.Name)
		})
	}
}

func TestEquipmentCategoryRepository_PatchEquipmentCategory(t *testing.T) {
	tests := []struct {
		name    string
		updates map[string]any
		missing bool
		wantErr error
	}{
		{name: "updates fields including zero values", updates: map[string]any{"name": "Lenses", "description": ""}},
		{name: "duplicate", updates: map[string]any{"name": "Scales"}, wantErr: errs.ErrDuplicatedKey},
		{name: "not found", updates: map[string]any{"name": "Lenses", "description": ""}, missing: true, wantErr: errs.ErrEntityNotFound},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctx := context.Background()
			repo, _ := setupEquipmentCategoryRepository(t)
			item := createTestEquipmentCategory(t, repo)
			other := &entity.EquipmentCategory{Name: "Scales", Description: "Precision"}
			require.NoError(t, repo.CreateEquipmentCategory(ctx, other))
			id := item.Id
			if tt.missing {
				id = 999
			}
			updated, err := repo.PatchEquipmentCategory(ctx, id, tt.updates)
			if tt.wantErr != nil {
				require.ErrorIs(t, err, tt.wantErr)
				require.Nil(t, updated)
				return
			}
			require.NoError(t, err)
			require.Equal(t, id, updated.Id)
			require.Equal(t, "Lenses", updated.Name)
			require.Empty(t, updated.Description)
			saved, err := repo.GetEquipmentCategoryById(ctx, id)
			require.NoError(t, err)
			require.Equal(t, updated, saved)
		})
	}
}

func TestEquipmentCategoryRepository_DeleteEquipmentCategory(t *testing.T) {
	tests := []struct {
		name    string
		create  bool
		deleted bool
		wantErr error
	}{
		{name: "soft delete", create: true},
		{name: "not found", wantErr: errs.ErrEntityNotFound},
		{name: "already deleted", create: true, deleted: true, wantErr: errs.ErrEntityNotFound},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctx := context.Background()
			repo, db := setupEquipmentCategoryRepository(t)
			id := 999
			if tt.create {
				id = createTestEquipmentCategory(t, repo).Id
			}
			if tt.deleted {
				require.NoError(t, repo.DeleteEquipmentCategory(ctx, id))
			}
			err := repo.DeleteEquipmentCategory(ctx, id)
			if tt.wantErr != nil {
				require.ErrorIs(t, err, tt.wantErr)
				return
			}
			require.NoError(t, err)
			_, err = repo.GetEquipmentCategoryById(ctx, id)
			require.ErrorIs(t, err, errs.ErrEntityNotFound)
			var deleted entity.EquipmentCategory
			require.NoError(t, db.Unscoped().First(&deleted, id).Error)
			require.True(t, deleted.DeletedAt.Valid)
		})
	}
}
