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

func setupLocationRepository(t *testing.T) (*repository.LocationRepository, *gorm.DB) {
	t.Helper()

	db, err := gorm.Open(sqlite.Open(":memory:"), &gorm.Config{TranslateError: true})
	require.NoError(t, err)
	sqlDB, err := db.DB()
	require.NoError(t, err)
	sqlDB.SetMaxOpenConns(1)
	t.Cleanup(func() { require.NoError(t, sqlDB.Close()) })
	require.NoError(t, db.AutoMigrate(&entity.Location{}))
	require.NoError(t, db.Exec("CREATE UNIQUE INDEX locations_address_room_uniq ON locations (address, room) WHERE deleted_at IS NULL").Error)
	return repository.NewLocationRepository(db), db
}

func createTestLocation(t *testing.T, repo *repository.LocationRepository) *entity.Location {
	t.Helper()

	item := &entity.Location{Address: "Main Street 1", Room: 101, IsActive: true}
	require.NoError(t, repo.CreateLocation(context.Background(), item))
	return item
}

func TestLocationRepository_CreateLocation(t *testing.T) {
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
			repo, _ := setupLocationRepository(t)
			if tt.duplicate {
				createTestLocation(t, repo)
			}
			item := &entity.Location{Address: "Main Street 1", Room: 101, IsActive: true}
			err := repo.CreateLocation(ctx, item)
			if tt.wantErr != nil {
				require.ErrorIs(t, err, tt.wantErr)
				return
			}
			require.NoError(t, err)
			require.NotZero(t, item.Id)
			saved, err := repo.GetLocationById(ctx, item.Id)
			require.NoError(t, err)
			require.Equal(t, item.Address, saved.Address)
		})
	}
}

func TestLocationRepository_GetAllLocations(t *testing.T) {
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
			repo, _ := setupLocationRepository(t)
			if tt.create {
				item := createTestLocation(t, repo)
				if tt.deleted {
					require.NoError(t, repo.DeleteLocation(ctx, item.Id))
				}
			}
			items, err := repo.GetAllLocations(ctx)
			require.NoError(t, err)
			require.Len(t, items, tt.count)
		})
	}
}

func TestLocationRepository_GetLocationById(t *testing.T) {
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
			repo, _ := setupLocationRepository(t)
			id := 999
			if tt.create {
				id = createTestLocation(t, repo).Id
			}
			if tt.deleted {
				require.NoError(t, repo.DeleteLocation(ctx, id))
			}
			item, err := repo.GetLocationById(ctx, id)
			if tt.wantErr != nil {
				require.ErrorIs(t, err, tt.wantErr)
				require.Nil(t, item)
				return
			}
			require.NoError(t, err)
			require.Equal(t, id, item.Id)
			require.Equal(t, "Main Street 1", item.Address)
		})
	}
}

func TestLocationRepository_PatchLocation(t *testing.T) {
	tests := []struct {
		name    string
		updates map[string]any
		missing bool
		wantErr error
	}{
		{name: "updates fields including zero values", updates: map[string]any{"address": "Main Street 2", "room": 103, "is_active": false}},
		{name: "duplicate", updates: map[string]any{"room": 102}, wantErr: errs.ErrDuplicatedKey},
		{name: "not found", updates: map[string]any{"address": "Main Street 2", "room": 103, "is_active": false}, missing: true, wantErr: errs.ErrEntityNotFound},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctx := context.Background()
			repo, _ := setupLocationRepository(t)
			item := createTestLocation(t, repo)
			other := &entity.Location{Address: "Main Street 1", Room: 102, IsActive: true}
			require.NoError(t, repo.CreateLocation(ctx, other))
			id := item.Id
			if tt.missing {
				id = 999
			}
			updated, err := repo.PatchLocation(ctx, id, tt.updates)
			if tt.wantErr != nil {
				require.ErrorIs(t, err, tt.wantErr)
				require.Nil(t, updated)
				return
			}
			require.NoError(t, err)
			require.Equal(t, id, updated.Id)
			require.Equal(t, "Main Street 2", updated.Address)
			require.Equal(t, 103, updated.Room)
			require.False(t, updated.IsActive)
			saved, err := repo.GetLocationById(ctx, id)
			require.NoError(t, err)
			require.Equal(t, updated, saved)
		})
	}
}

func TestLocationRepository_DeleteLocation(t *testing.T) {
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
			repo, db := setupLocationRepository(t)
			id := 999
			if tt.create {
				id = createTestLocation(t, repo).Id
			}
			if tt.deleted {
				require.NoError(t, repo.DeleteLocation(ctx, id))
			}
			err := repo.DeleteLocation(ctx, id)
			if tt.wantErr != nil {
				require.ErrorIs(t, err, tt.wantErr)
				return
			}
			require.NoError(t, err)
			_, err = repo.GetLocationById(ctx, id)
			require.ErrorIs(t, err, errs.ErrEntityNotFound)
			var deleted entity.Location
			require.NoError(t, db.Unscoped().First(&deleted, id).Error)
			require.True(t, deleted.DeletedAt.Valid)
		})
	}
}
