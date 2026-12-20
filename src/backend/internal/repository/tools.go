package repository

import (
	"errors"

	errs "github.com/TwiLightDM/lab-track/internal/errors"
	"gorm.io/gorm"
)

func checkGORMError(err error) error {
	switch {
	case errors.Is(err, gorm.ErrDuplicatedKey):
		return errs.ErrDuplicatedKey
	case errors.Is(err, gorm.ErrForeignKeyViolated):
		return errs.ErrForeignKeyViolated
	case errors.Is(err, gorm.ErrRecordNotFound):
		return errs.ErrEntityNotFound
	default:
		return err
	}
}

func checkMutationResult(result *gorm.DB) error {
	if result.Error != nil {
		return checkGORMError(result.Error)
	}
	if result.RowsAffected == 0 {
		return errs.ErrEntityNotFound
	}
	return nil
}
