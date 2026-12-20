package service

import (
	"context"
	"errors"
	"fmt"

	"github.com/TwiLightDM/lab-track/internal/entity"
	errs "github.com/TwiLightDM/lab-track/internal/errors"
	"golang.org/x/crypto/bcrypt"
)

type UserRepository interface {
	CreateUser(ctx context.Context, user *entity.User) error
	GetAllUsers(ctx context.Context) ([]entity.User, error)
	GetUserById(ctx context.Context, id int) (*entity.User, error)
	PatchUser(ctx context.Context, id int, updates map[string]any) (*entity.User, error)
	DeleteUser(ctx context.Context, id int) error

	GetUserByEmail(ctx context.Context, email string) (*entity.User, error)
}

type JWTGenerator interface {
	GenerateAccessToken(data map[string]any) (string, error)
	GenerateRefreshToken(data map[string]any) (string, error)
}

type UserService struct {
	repository   UserRepository
	jwtGenerator JWTGenerator
}

func NewUserService(repository UserRepository, jwtGenerator JWTGenerator) *UserService {
	return &UserService{repository: repository, jwtGenerator: jwtGenerator}
}

func (s *UserService) CreateUser(
	ctx context.Context,
	name,
	surname,
	email,
	password,
	role string,
) (*entity.User, string, string, error) {
	hashedPassword, err := hashPassword(password)
	if err != nil {
		return nil, "", "", err
	}

	user := entity.User{
		Name:     name,
		Surname:  surname,
		Email:    email,
		Password: hashedPassword,
		Role:     role,
		IsActive: true,
	}

	if err = s.repository.CreateUser(ctx, &user); err != nil {
		return nil, "", "", err
	}

	return s.userWithTokens(&user)
}

func (s *UserService) GetAllUsers(ctx context.Context) ([]entity.User, error) {
	return s.repository.GetAllUsers(ctx)
}

func (s *UserService) GetUserById(ctx context.Context, id int) (*entity.User, error) {
	return s.repository.GetUserById(ctx, id)
}

func (s *UserService) PatchUser(
	ctx context.Context,
	id int,
	name,
	surname,
	email,
	password,
	role *string,
) (*entity.User, error) {
	updates := make(map[string]any)

	for field, value := range map[string]*string{
		"name":    name,
		"surname": surname,
		"email":   email,
		"role":    role,
	} {
		if value != nil {
			updates[field] = value
		}
	}

	if password != nil {
		hashedPassword, err := hashPassword(*password)
		if err != nil {
			return nil, err
		}

		updates["password"] = hashedPassword
	}

	if len(updates) == 0 {
		return nil, fmt.Errorf("нечего изменять: %w", errs.ErrNoFieldsProvided)
	}

	user, err := s.repository.PatchUser(ctx, id, updates)
	if err != nil {
		return nil, err
	}

	return user, nil
}

func hashPassword(password string) (string, error) {
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	return string(hash), err
}

func (s *UserService) DeleteUser(ctx context.Context, id int) error {
	if id == 0 {
		return fmt.Errorf("id не может быть 0: %w", errs.ErrInvalidValue)
	}

	return s.repository.DeleteUser(ctx, id)
}

func (s *UserService) RefreshTokens(ctx context.Context, id int) (*entity.User, string, string, error) {
	user, err := s.repository.GetUserById(ctx, id)
	if err != nil {
		return nil, "", "", err
	}

	return s.userWithTokens(user)
}

func (s *UserService) Login(ctx context.Context, email, password string) (*entity.User, string, string, error) {
	user, err := s.repository.GetUserByEmail(ctx, email)
	if err != nil {
		return nil, "", "", err
	}

	err = bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(password))
	if errors.Is(err, bcrypt.ErrMismatchedHashAndPassword) {
		return nil, "", "", errs.ErrInvalidCredentials
	}
	if err != nil {
		return nil, "", "", err
	}

	return s.userWithTokens(user)
}

func (s *UserService) userWithTokens(user *entity.User) (*entity.User, string, string, error) {
	data := map[string]any{
		"id":   user.Id,
		"role": user.Role,
	}

	accessToken, err := s.jwtGenerator.GenerateAccessToken(data)
	if err != nil {
		return nil, "", "", err
	}

	refreshToken, err := s.jwtGenerator.GenerateRefreshToken(data)
	if err != nil {
		return nil, "", "", err
	}

	return user, accessToken, refreshToken, nil
}
