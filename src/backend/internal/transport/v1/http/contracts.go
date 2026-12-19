package httpapi

import "github.com/labstack/echo/v4"

type validatorService interface {
	ValidateError(c echo.Context, err error) error
	ValidateRequest(s any) error
	GetPageAndLimit(c echo.Context) (int, int)
}
