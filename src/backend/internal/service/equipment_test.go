package service_test

import (
	"context"
	"errors"
	"io"
	"strings"
	"testing"

	"github.com/TwiLightDM/lab-track/internal/entity"
	errs "github.com/TwiLightDM/lab-track/internal/errors"
	"github.com/TwiLightDM/lab-track/internal/mocks"
	"github.com/TwiLightDM/lab-track/internal/service"
	"github.com/google/uuid"
	"github.com/stretchr/testify/mock"
	"github.com/stretchr/testify/require"
)

const equipmentPhotoLink = "http://localhost:9000/lab-track/photo?signature=test"

func newEquipmentServiceMocks(t *testing.T) (*mocks.MockEquipmentRepository, *mocks.MockEquipmentPhotoStorage, *service.EquipmentService) {
	t.Helper()

	repo := mocks.NewMockEquipmentRepository(t)
	storage := mocks.NewMockEquipmentPhotoStorage(t)
	return repo, storage, service.NewEquipmentService(repo, storage)
}

func expectEquipmentPhotoUpload(
	t *testing.T,
	storage *mocks.MockEquipmentPhotoStorage,
	photo *entity.EquipmentPhoto,
	uploadErr, signErr error,
) *string {
	t.Helper()

	var uploadedKey string
	put := storage.EXPECT().
		Put(mock.Anything, mock.Anything, mock.Anything, int64(len(photo.Data)), photo.ContentType).
		Run(func(_ context.Context, key string, reader io.Reader, _ int64, _ string) {
			uploadedKey = key
			filename, ok := strings.CutPrefix(key, "equipment/42/")
			require.True(t, ok)
			_, err := uuid.Parse(filename)
			require.NoError(t, err)
			data, err := io.ReadAll(reader)
			require.NoError(t, err)
			require.Equal(t, photo.Data, data)
		}).
		Return(uploadErr).Once()
	if uploadErr == nil {
		storage.EXPECT().PhotoURL(mock.Anything, mock.MatchedBy(func(key string) bool {
			return key == uploadedKey
		})).NotBefore(put).Return(equipmentPhotoLink, signErr).Once()
	}
	return &uploadedKey
}

func expectEquipmentPhotoRemoval(storage *mocks.MockEquipmentPhotoStorage, key *string, removeErr error) {
	storage.EXPECT().Remove(mock.Anything, mock.MatchedBy(func(removed string) bool {
		return removed == *key
	})).Return(removeErr).Once()
}

func TestEquipmentService_CreateEquipment(t *testing.T) {
	tests := []struct {
		name       string
		withPhoto  bool
		reserveErr error
		uploadErr  error
		signErr    error
		repoErr    error
		removeErr  error
		wantErr    error
	}{
		{name: "without photo"},
		{name: "with photo", withPhoto: true},
		{name: "duplicate serial number", repoErr: errs.ErrDuplicatedKey, wantErr: errs.ErrDuplicatedKey},
		{name: "reserve ID fails", withPhoto: true, reserveErr: errs.ErrInvalidValue, wantErr: errs.ErrInvalidValue},
		{name: "upload fails", withPhoto: true, uploadErr: errors.New("upload failed"), wantErr: errs.ErrEquipmentStorageUnavailable},
		{name: "signing fails", withPhoto: true, signErr: errors.New("signing failed"), wantErr: errs.ErrEquipmentStorageUnavailable},
		{name: "insert fails after upload", withPhoto: true, repoErr: errs.ErrForeignKeyViolated, wantErr: errs.ErrForeignKeyViolated},
		{
			name: "insert and cleanup fail", withPhoto: true, repoErr: errs.ErrDuplicatedKey,
			removeErr: errors.New("remove failed"), wantErr: errs.ErrDuplicatedKey,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			repo, storage, svc := newEquipmentServiceMocks(t)
			var photo *entity.EquipmentPhoto
			var uploadedKey *string
			if tt.withPhoto {
				photo = &entity.EquipmentPhoto{Data: []byte("photo"), ContentType: "image/png"}
				repo.EXPECT().ReserveEquipmentID(mock.Anything).Return(42, tt.reserveErr).Once()
				if tt.reserveErr == nil {
					uploadedKey = expectEquipmentPhotoUpload(t, storage, photo, tt.uploadErr, tt.signErr)
				}
			}
			if tt.reserveErr == nil && tt.uploadErr == nil && tt.signErr == nil {
				repo.EXPECT().CreateEquipment(mock.Anything, mock.Anything).
					Run(func(_ context.Context, item *entity.Equipment) {
						require.Equal(t, "Microscope", item.Name)
						require.Equal(t, "SN-001", item.SerialNumber)
						require.Equal(t, "idle", item.State)
						require.Equal(t, "Optical", item.Description)
						require.Equal(t, 2, item.CategoryId)
						require.Equal(t, 3, item.LocationId)
						_, err := uuid.Parse(item.InventoryNumber)
						require.NoError(t, err)
						if tt.withPhoto {
							require.Equal(t, 42, item.Id)
							require.NotNil(t, item.ImageURL)
							require.NotEmpty(t, *uploadedKey)
							require.Equal(t, *uploadedKey, *item.ImageURL)
						} else {
							require.Zero(t, item.Id)
							require.Nil(t, item.ImageURL)
							item.Id = 42
						}
					}).Return(tt.repoErr).Once()
			}
			if tt.withPhoto && (tt.signErr != nil || tt.repoErr != nil) {
				expectEquipmentPhotoRemoval(storage, uploadedKey, tt.removeErr)
			}

			item, err := svc.CreateEquipment(context.Background(), "Microscope", "SN-001", "idle", "Optical", 2, 3, photo)
			requireServiceError(t, err, tt.wantErr, "")
			if tt.wantErr != nil {
				require.Nil(t, item)
				if tt.removeErr != nil {
					require.ErrorIs(t, err, tt.removeErr)
				}
				return
			}
			require.Equal(t, 42, item.Id)
			if tt.withPhoto {
				require.NotNil(t, item.ImageURL)
				require.Equal(t, equipmentPhotoLink, *item.ImageURL)
			} else {
				require.Nil(t, item.ImageURL)
			}
		})
	}
}

func TestEquipmentService_PatchEquipment(t *testing.T) {
	tests := []struct {
		name       string
		withFields bool
		withPhoto  bool
		uploadErr  error
		repoErr    error
		wantErr    error
	}{
		{name: "no fields", wantErr: errs.ErrNoFieldsProvided},
		{name: "fields only", withFields: true},
		{name: "photo only", withPhoto: true},
		{name: "fields and photo", withFields: true, withPhoto: true},
		{name: "not found", withFields: true, repoErr: errs.ErrEntityNotFound, wantErr: errs.ErrEntityNotFound},
		{name: "upload fails", withPhoto: true, uploadErr: errors.New("upload failed"), wantErr: errs.ErrEquipmentStorageUnavailable},
		{name: "update fails after upload", withPhoto: true, repoErr: errs.ErrEntityNotFound, wantErr: errs.ErrEntityNotFound},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			repo, storage, svc := newEquipmentServiceMocks(t)
			var name, serial, state, description *string
			var category, location *int
			expected := make(map[string]any)
			if tt.withFields {
				name, serial, state, description = new("Updated"), new(""), new("in_use"), new("Optical")
				category, location = new(2), new(3)
				expected = map[string]any{
					"name": "Updated", "serial_number": "", "state": "in_use",
					"description": "Optical", "category_id": 2, "location_id": 3,
				}
			}
			var photo *entity.EquipmentPhoto
			var uploadedKey *string
			if tt.withPhoto {
				photo = &entity.EquipmentPhoto{Data: []byte("photo"), ContentType: "image/png"}
				uploadedKey = expectEquipmentPhotoUpload(t, storage, photo, tt.uploadErr, nil)
			}
			if (tt.withFields || tt.withPhoto) && tt.uploadErr == nil {
				repo.EXPECT().PatchEquipment(mock.Anything, 42, mock.Anything).
					RunAndReturn(func(_ context.Context, id int, updates map[string]any) (*entity.Equipment, error) {
						if tt.withPhoto {
							require.NotEmpty(t, *uploadedKey)
							expected["image_url"] = *uploadedKey
						}
						require.Equal(t, expected, updates)
						if tt.repoErr != nil {
							return nil, tt.repoErr
						}
						return &entity.Equipment{Id: id}, nil
					}).Once()
			}
			if tt.withPhoto && tt.repoErr != nil {
				expectEquipmentPhotoRemoval(storage, uploadedKey, nil)
			}

			item, err := svc.PatchEquipment(context.Background(), 42, name, serial, state, description, category, location, photo)
			requireServiceError(t, err, tt.wantErr, "")
			if tt.wantErr != nil {
				require.Nil(t, item)
				return
			}
			require.Equal(t, 42, item.Id)
			if tt.withPhoto {
				require.NotNil(t, item.ImageURL)
				require.Equal(t, equipmentPhotoLink, *item.ImageURL)
			} else {
				require.Nil(t, item.ImageURL)
			}
		})
	}
}

func TestEquipmentService_GetAllEquipment(t *testing.T) {
	tests := []struct {
		name    string
		items   []entity.Equipment
		repoErr error
		signErr error
		wantErr error
	}{
		{name: "empty list"},
		{name: "sign stored photo", items: []entity.Equipment{{Id: 42, ImageURL: new("/api/v1/equipment/42/image")}, {Id: 43}}},
		{name: "repository error", repoErr: errs.ErrInvalidValue, wantErr: errs.ErrInvalidValue},
		{
			name: "signing fails", items: []entity.Equipment{{Id: 42, ImageURL: new("/api/v1/equipment/42/image")}},
			signErr: errors.New("signing failed"), wantErr: errs.ErrEquipmentStorageUnavailable,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			repo, storage, svc := newEquipmentServiceMocks(t)
			repo.EXPECT().GetAllEquipment(mock.Anything, entity.EquipmentFilter{}).Return(tt.items, int64(len(tt.items)), tt.repoErr).Once()
			if len(tt.items) > 0 {
				storage.EXPECT().PhotoURL(mock.Anything, "equipment/42").Return(equipmentPhotoLink, tt.signErr).Once()
			}

			items, _, err := svc.GetAllEquipment(context.Background(), entity.EquipmentFilter{})
			requireServiceError(t, err, tt.wantErr, "")
			if tt.wantErr != nil {
				require.Nil(t, items)
				return
			}
			require.Len(t, items, len(tt.items))
			if len(items) > 0 {
				require.Equal(t, equipmentPhotoLink, *items[0].ImageURL)
				require.Nil(t, items[1].ImageURL)
			}
		})
	}
}

func TestEquipmentService_GetEquipmentById(t *testing.T) {
	const key = "equipment/42/58dae5f6-d259-4251-94cb-7ca899b6c798"
	tests := []struct {
		name    string
		item    *entity.Equipment
		repoErr error
	}{
		{name: "without photo", item: &entity.Equipment{Id: 42}},
		{name: "sign stored photo", item: &entity.Equipment{Id: 42, ImageURL: new(key)}},
		{name: "not found", repoErr: errs.ErrEntityNotFound},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			repo, storage, svc := newEquipmentServiceMocks(t)
			repo.EXPECT().GetEquipmentById(mock.Anything, 42).Return(tt.item, tt.repoErr).Once()
			hasPhoto := tt.item != nil && tt.item.ImageURL != nil
			if hasPhoto {
				storage.EXPECT().PhotoURL(mock.Anything, key).Return(equipmentPhotoLink, nil).Once()
			}

			item, err := svc.GetEquipmentById(context.Background(), 42)
			requireServiceError(t, err, tt.repoErr, "")
			if tt.repoErr != nil {
				require.Nil(t, item)
				return
			}
			require.Equal(t, 42, item.Id)
			if hasPhoto {
				require.Equal(t, equipmentPhotoLink, *item.ImageURL)
			} else {
				require.Nil(t, item.ImageURL)
			}
		})
	}
}

func TestEquipmentService_DeleteEquipment(t *testing.T) {
	tests := []struct {
		name    string
		wantErr error
	}{
		{name: "success"},
		{name: "not found", wantErr: errs.ErrEntityNotFound},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			repo, _, svc := newEquipmentServiceMocks(t)
			repo.EXPECT().DeleteEquipment(mock.Anything, 42).Return(tt.wantErr).Once()
			requireServiceError(t, svc.DeleteEquipment(context.Background(), 42), tt.wantErr, "")
		})
	}
}
