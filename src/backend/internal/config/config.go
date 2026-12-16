package config

import (
	"errors"
	"log"
	"os"
	"strconv"
	"time"

	"github.com/joho/godotenv"
)

type Config struct {
	Postgres struct {
		Host     string
		Port     string
		User     string
		Password string
		DBName   string
	}
	MinIO struct {
		Endpoint       string
		PublicEndpoint string
		AccessKey      string
		SecretKey      string
		Bucket         string
		Secure         bool
	}
	JWT struct {
		Secret          string
		AccessDuration  time.Duration
		RefreshDuration time.Duration
	}
}

func NewConfig() *Config {
	envFiles := []string{
		".env",
		"../../.env",
	}

	for _, file := range envFiles {
		if err := godotenv.Load(file); err != nil {
			if errors.Is(err, os.ErrNotExist) {
				continue
			}

			log.Fatalf("Ошибка загрузки %s: %v", file, err)
		}
	}

	cfg := &Config{}
	cfg.Postgres.Host = os.Getenv("POSTGRES_HOST")
	cfg.Postgres.Port = os.Getenv("POSTGRES_PORT")
	cfg.Postgres.User = os.Getenv("POSTGRES_USER")
	cfg.Postgres.Password = os.Getenv("POSTGRES_PASSWORD")
	cfg.Postgres.DBName = os.Getenv("POSTGRES_DB")

	cfg.MinIO.Endpoint = os.Getenv("MINIO_ENDPOINT")
	cfg.MinIO.PublicEndpoint = os.Getenv("MINIO_PUBLIC_ENDPOINT")
	cfg.MinIO.AccessKey = os.Getenv("MINIO_ROOT_USER")
	cfg.MinIO.SecretKey = os.Getenv("MINIO_ROOT_PASSWORD")
	cfg.MinIO.Bucket = os.Getenv("MINIO_BUCKET")
	secure, err := strconv.ParseBool(os.Getenv("MINIO_USE_SSL"))
	if err != nil {
		log.Fatal("invalid MINIO_USE_SSL")
	}
	cfg.MinIO.Secure = secure

	cfg.JWT.Secret = os.Getenv("JWT_SECRET")
	accessDuration, err := time.ParseDuration(os.Getenv("JWT_ACCESS_TOKEN_DURATION"))
	if err != nil {
		log.Fatal("invalid JWT_ACCESS_TOKEN_DURATION")
	}
	cfg.JWT.AccessDuration = accessDuration

	refreshDuration, err := time.ParseDuration(os.Getenv("JWT_REFRESH_TOKEN_DURATION"))
	if err != nil {
		log.Fatal("invalid JWT_REFRESH_TOKEN_DURATION")
	}
	cfg.JWT.RefreshDuration = refreshDuration
	return cfg
}
