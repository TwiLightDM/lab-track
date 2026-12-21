package repository_test

import (
	"context"
	"errors"
	"io"
	"strconv"
	"strings"
	"testing"

	"github.com/TwiLightDM/lab-track/internal/entity"
	errs "github.com/TwiLightDM/lab-track/internal/errors"
	"github.com/TwiLightDM/lab-track/internal/repository"
	"github.com/TwiLightDM/lab-track/internal/service"
	"github.com/glebarez/sqlite"
	"github.com/google/uuid"
	"github.com/stretchr/testify/require"
	"gorm.io/gorm"
)

func setupEquipmentRepository(t *testing.T) (*repository.EquipmentRepository, *gorm.DB) {
	t.Helper()

	db, err := gorm.Open(sqlite.Open(":memory:"), &gorm.Config{TranslateError: true})
	require.NoError(t, err)
	sqlDB, err := db.DB()
	require.NoError(t, err)
	sqlDB.SetMaxOpenConns(1)
	t.Cleanup(func() { require.NoError(t, sqlDB.Close()) })
	require.NoError(t, db.AutoMigrate(&entity.Equipment{}))
	require.NoError(t, db.Exec("CREATE UNIQUE INDEX equipment_inventory_test_idx ON equipments (inventory_number)").Error)
	require.NoError(t, db.Exec("CREATE UNIQUE INDEX equipment_serial_test_idx ON equipments (serial_number)").Error)

	return repository.NewEquipmentRepository(db), db
}

func createTestEquipment(t *testing.T, repo *repository.EquipmentRepository, inventory, serial string) *entity.Equipment {
	t.Helper()

	item := &entity.Equipment{Name: "Microscope", InventoryNumber: inventory, SerialNumber: serial, State: "idle"}
	require.NoError(t, repo.CreateEquipment(context.Background(), item))
	return item
}

func TestEquipmentRepository_CreateEquipment(t *testing.T) {
	tests := []struct {
		name      string
		inventory string
		serial    string
		wantErr   error
	}{
		{name: "success", inventory: "INV-002", serial: "SN-002"},
		{name: "empty serial number", inventory: "INV-002"},
		{name: "duplicate inventory number", inventory: "INV-001", serial: "SN-002", wantErr: errs.ErrDuplicatedKey},
		{name: "duplicate serial number", inventory: "INV-002", serial: "SN-001", wantErr: errs.ErrDuplicatedKey},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctx := context.Background()
			repo, db := setupEquipmentRepository(t)
			createTestEquipment(t, repo, "INV-001", "SN-001")
			item := &entity.Equipment{Name: "Centrifuge", InventoryNumber: tt.inventory, SerialNumber: tt.serial, State: "idle"}

			err := repo.CreateEquipment(ctx, item)
			if tt.wantErr != nil {
				require.ErrorIs(t, err, tt.wantErr)
				return
			}

			require.NoError(t, err)
			require.NotZero(t, item.Id)
			var serial *string
			require.NoError(t, db.Model(&entity.Equipment{}).Select("serial_number").Where("id = ?", item.Id).Row().Scan(&serial))
			require.NotNil(t, serial)
			require.Equal(t, tt.serial, *serial)
		})
	}
}

func TestEquipmentRepository_GetAllEquipment(t *testing.T) {
	tests := []struct {
		name              string
		count             int
		removed           int
		expected          int
		expectedInventory string
		filter            entity.EquipmentFilter
	}{
		{name: "empty list"},
		{name: "equipment exists", count: 2, expected: 2},
		{name: "excludes deleted equipment", count: 2, removed: 1, expected: 1},
		{name: "partial name", count: 2, expected: 2, filter: entity.EquipmentFilter{Name: "SCOPE"}},
		{name: "partial inventory number", count: 2, expected: 1, filter: entity.EquipmentFilter{InventoryNumber: "nv-2"}},
		{name: "literal wildcard", count: 2, filter: entity.EquipmentFilter{Name: "%"}},
		{name: "location", count: 2, expected: 1, filter: entity.EquipmentFilter{LocationId: 2}},
		{name: "exact state", count: 2, expected: 2, filter: entity.EquipmentFilter{State: "idle"}},
		{name: "partial state does not match", count: 2, filter: entity.EquipmentFilter{State: "idl"}},
		{name: "all filters match", count: 2, expected: 1, filter: entity.EquipmentFilter{Name: "micro", InventoryNumber: "inv-2", LocationId: 2, State: "idle"}},
		{name: "state must match other filters", count: 2, filter: entity.EquipmentFilter{LocationId: 2, State: "in_use"}},
		{name: "filters must match the same item", count: 2, filter: entity.EquipmentFilter{InventoryNumber: "inv-2", LocationId: 1}},
		{name: "matching deleted equipment excluded", count: 2, removed: 1, filter: entity.EquipmentFilter{LocationId: 1}},
		{name: "second page of active equipment", count: 4, removed: 1, expected: 1, expectedInventory: "INV-3", filter: entity.EquipmentFilter{Page: 2, Limit: 1}},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctx := context.Background()
			repo, _ := setupEquipmentRepository(t)
			for i := 0; i < tt.count; i++ {
				number := strconv.Itoa(i + 1)
				item := &entity.Equipment{
					Name:            "Microscope",
					InventoryNumber: "INV-" + number,
					SerialNumber:    "SN-" + number,
					State:           "idle",
					LocationId:      i + 1,
				}
				require.NoError(t, repo.CreateEquipment(ctx, item))
				if i < tt.removed {
					require.NoError(t, repo.DeleteEquipment(ctx, item.Id))
				}
			}

			filter := tt.filter
			if filter.Page == 0 {
				filter.Page, filter.Limit = 1, 10
			}
			items, total, err := repo.GetAllEquipment(ctx, filter)
			require.NoError(t, err)
			require.Len(t, items, tt.expected)
			expectedTotal := tt.expected
			if tt.filter.Page > 1 {
				expectedTotal = tt.count - tt.removed
			}
			require.Equal(t, int64(expectedTotal), total)
			if tt.expectedInventory != "" {
				require.Equal(t, tt.expectedInventory, items[0].InventoryNumber)
			}
			for _, item := range items {
				require.False(t, item.DeletedAt.Valid)
			}
		})
	}
}

func TestEquipmentRepository_GetEquipmentById(t *testing.T) {
	tests := []struct {
		name    string
		missing bool
		deleted bool
		wantErr error
	}{
		{name: "success"},
		{name: "missing equipment", missing: true, wantErr: errs.ErrEntityNotFound},
		{name: "deleted equipment", deleted: true, wantErr: errs.ErrEntityNotFound},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctx := context.Background()
			repo, _ := setupEquipmentRepository(t)
			item := createTestEquipment(t, repo, "INV-001", "SN-001")
			id := item.Id
			if tt.missing {
				id++
			}
			if tt.deleted {
				require.NoError(t, repo.DeleteEquipment(ctx, id))
			}

			found, err := repo.GetEquipmentById(ctx, id)
			if tt.wantErr != nil {
				require.ErrorIs(t, err, tt.wantErr)
				require.Nil(t, found)
				return
			}

			require.NoError(t, err)
			require.Equal(t, item.Id, found.Id)
			require.Equal(t, item.InventoryNumber, found.InventoryNumber)
		})
	}
}

func TestEquipmentRepository_PatchEquipment(t *testing.T) {
	tests := []struct {
		name    string
		updates map[string]any
		deleted bool
		wantErr error
	}{
		{name: "updates requested fields", updates: map[string]any{"state": "in_use", "description": ""}},
		{name: "duplicate serial number", updates: map[string]any{"serial_number": "SN-002"}, wantErr: errs.ErrDuplicatedKey},
		{name: "deleted equipment", updates: map[string]any{"state": "in_use"}, deleted: true, wantErr: errs.ErrEntityNotFound},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctx := context.Background()
			repo, db := setupEquipmentRepository(t)
			item := createTestEquipment(t, repo, "INV-001", "SN-001")
			createTestEquipment(t, repo, "INV-002", "SN-002")
			require.NoError(t, db.Model(item).Update("description", "Old description").Error)
			if tt.deleted {
				require.NoError(t, repo.DeleteEquipment(ctx, item.Id))
			}

			updated, err := repo.PatchEquipment(ctx, item.Id, tt.updates)
			if tt.wantErr != nil {
				require.ErrorIs(t, err, tt.wantErr)
				require.Nil(t, updated)
				return
			}

			require.NoError(t, err)
			require.Equal(t, item.Id, updated.Id)
			require.Equal(t, "in_use", updated.State)
			require.Empty(t, updated.Description)
			require.Equal(t, item.Name, updated.Name)
			require.Equal(t, item.SerialNumber, updated.SerialNumber)
		})
	}
}

func TestEquipmentRepository_DeleteEquipment(t *testing.T) {
	tests := []struct {
		name    string
		missing bool
		deleted bool
		wantErr error
	}{
		{name: "soft delete"},
		{name: "missing equipment", missing: true, wantErr: errs.ErrEntityNotFound},
		{name: "already deleted", deleted: true, wantErr: errs.ErrEntityNotFound},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ctx := context.Background()
			repo, db := setupEquipmentRepository(t)
			item := createTestEquipment(t, repo, "INV-001", "SN-001")
			id := item.Id
			if tt.missing {
				id++
			}
			if tt.deleted {
				require.NoError(t, repo.DeleteEquipment(ctx, id))
			}

			err := repo.DeleteEquipment(ctx, id)
			if tt.wantErr != nil {
				require.ErrorIs(t, err, tt.wantErr)
				return
			}

			require.NoError(t, err)
			_, err = repo.GetEquipmentById(ctx, id)
			require.ErrorIs(t, err, errs.ErrEntityNotFound)
			var deleted entity.Equipment
			require.NoError(t, db.Unscoped().First(&deleted, id).Error)
			require.True(t, deleted.DeletedAt.Valid)
		})
	}
}

type equipmentPhotoStorage struct {
	key      string
	err      error
	uploaded bool
	removed  []string
}

func (s *equipmentPhotoStorage) Remove(_ context.Context, key string) error {
	s.removed = append(s.removed, key)
	return nil
}

func (s *equipmentPhotoStorage) Put(_ context.Context, key string, _ io.Reader, _ int64, _ string) error {
	s.key = key
	s.uploaded = s.err == nil
	return s.err
}

func (s *equipmentPhotoStorage) PhotoURL(_ context.Context, key string) (string, error) {
	return "http://localhost:9000/lab-track/" + key, nil
}

type equipmentRepositoryWithSequence struct {
	*repository.EquipmentRepository
	lastID int
}

func (r *equipmentRepositoryWithSequence) ReserveEquipmentID(context.Context) (int, error) {
	r.lastID++
	return r.lastID, nil
}

func TestEquipmentPhotoUpload(t *testing.T) {
	equipmentRepo, db := setupEquipmentRepository(t)

	ctx := context.Background()
	repo := &equipmentRepositoryWithSequence{EquipmentRepository: equipmentRepo}
	storage := &equipmentPhotoStorage{err: errors.New("upload failed")}
	var insertError error
	require.NoError(t, db.Callback().Create().Before("gorm:create").Register("test:photo_uploaded", func(tx *gorm.DB) {
		equipment := tx.Statement.Dest.(*entity.Equipment)
		require.True(t, storage.uploaded, "equipment must be inserted after a successful upload")
		require.NotNil(t, equipment.ImageURL)
		require.Equal(t, storage.key, *equipment.ImageURL)
		if insertError != nil {
			_ = tx.AddError(insertError)
		}
	}))
	var updateError error
	require.NoError(t, db.Callback().Update().Before("gorm:update").Register("test:photo_uploaded", func(tx *gorm.DB) {
		fields, ok := tx.Statement.Dest.(map[string]any)
		if ok {
			if _, setsPhotoURL := fields["image_url"]; setsPhotoURL {
				require.True(t, storage.uploaded, "image_url must be written after a successful upload")
				if updateError != nil {
					_ = tx.AddError(updateError)
				}
			}
		}
	}))
	equipmentService := service.NewEquipmentService(repo, storage)
	photo := &entity.EquipmentPhoto{Data: []byte("image"), ContentType: "image/png"}

	_, err := equipmentService.CreateEquipment(ctx, "Microscope", "", "idle", "", 1, 1, photo)
	require.ErrorIs(t, err, errs.ErrEquipmentStorageUnavailable)
	filter := entity.EquipmentFilter{Page: 1, Limit: 10}
	items, _, err := repo.GetAllEquipment(ctx, filter)
	require.NoError(t, err)
	require.Empty(t, items)

	storage.err = nil
	insertError = errors.New("database insert failed")
	_, err = equipmentService.CreateEquipment(ctx, "Microscope", "", "idle", "", 1, 1, photo)
	require.ErrorIs(t, err, insertError)
	require.Equal(t, []string{storage.key}, storage.removed)
	items, _, err = repo.GetAllEquipment(ctx, filter)
	require.NoError(t, err)
	require.Empty(t, items)

	insertError = nil
	storage.removed = nil
	item, err := equipmentService.CreateEquipment(ctx, "Microscope", "", "idle", "", 1, 1, photo)
	require.NoError(t, err)
	prefix := "equipment/" + strconv.Itoa(item.Id)
	filename, ok := strings.CutPrefix(storage.key, prefix+"/")
	require.True(t, ok)
	_, err = uuid.Parse(filename)
	require.NoError(t, err)
	require.NotNil(t, item.ImageURL)
	require.Equal(t, "http://localhost:9000/lab-track/"+storage.key, *item.ImageURL)
	storedKey := storage.key

	storage.err = errors.New("replacement failed")
	storage.uploaded = false
	name := "Updated microscope"
	_, err = equipmentService.PatchEquipment(ctx, item.Id, &name, nil, nil, nil, nil, nil, photo)
	require.ErrorIs(t, err, errs.ErrEquipmentStorageUnavailable)
	require.Empty(t, storage.removed)
	saved, err := repo.GetEquipmentById(ctx, item.Id)
	require.NoError(t, err)
	require.Equal(t, item.Name, saved.Name)
	require.Equal(t, storedKey, *saved.ImageURL)
	signed, err := equipmentService.GetEquipmentById(ctx, item.Id)
	require.NoError(t, err)
	require.Equal(t, item.ImageURL, signed.ImageURL)

	storage.err = nil
	updateError = errors.New("database update failed")
	_, err = equipmentService.PatchEquipment(ctx, item.Id, &name, nil, nil, nil, nil, nil, photo)
	require.ErrorIs(t, err, updateError)
	require.Equal(t, []string{storage.key}, storage.removed)
	require.NotEqual(t, storedKey, storage.key)
	saved, err = repo.GetEquipmentById(ctx, item.Id)
	require.NoError(t, err)
	require.Equal(t, item.Name, saved.Name)
	require.Equal(t, storedKey, *saved.ImageURL)

	updateError = nil
	updated, err := equipmentService.PatchEquipment(ctx, item.Id, nil, nil, nil, nil, nil, nil, photo)
	require.NoError(t, err)
	require.True(t, storage.uploaded)
	require.NotEqual(t, storedKey, storage.key)
	require.Equal(t, "http://localhost:9000/lab-track/"+storage.key, *updated.ImageURL)

	_, err = repo.PatchEquipment(ctx, item.Id, map[string]any{"image_url": "/api/v1/" + prefix + "/image"})
	require.NoError(t, err)
	legacyItem, err := equipmentService.GetEquipmentById(ctx, item.Id)
	require.NoError(t, err)
	require.Equal(t, "http://localhost:9000/lab-track/"+prefix, *legacyItem.ImageURL)
}
