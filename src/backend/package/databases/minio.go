package databases

import (
	"context"
	"fmt"
	"io"
	"time"

	"github.com/minio/minio-go/v7"
	"github.com/minio/minio-go/v7/pkg/credentials"
)

const lifetime = time.Hour

type MinIOStorage struct {
	client *minio.Client
	signer *minio.Client
	bucket string
}

func InitMinIO(
	ctx context.Context,
	endpoint,
	publicEndpoint,
	accessKey,
	secretKey,
	bucket string,
	secure bool,
) (*MinIOStorage, error) {
	if accessKey == "" || secretKey == "" || bucket == "" {
		return nil, fmt.Errorf("MINIO_ROOT_USER, MINIO_ROOT_PASSWORD and MINIO_BUCKET are required")
	}
	creds := credentials.NewStaticV4(accessKey, secretKey, "")
	client, err := minio.New(endpoint, &minio.Options{
		Creds:  creds,
		Secure: secure,
	})
	if err != nil {
		return nil, err
	}
	if err := ensureMinIOBucket(ctx, client, bucket); err != nil {
		return nil, err
	}
	if publicEndpoint == "" {
		publicEndpoint = endpoint
	}
	region, err := client.GetBucketLocation(ctx, bucket)
	if err != nil {
		return nil, fmt.Errorf("get MinIO bucket region: %w", err)
	}
	signer, err := minio.New(publicEndpoint, &minio.Options{
		Creds:        creds,
		Secure:       secure,
		Region:       region,
		BucketLookup: minio.BucketLookupPath,
	})
	if err != nil {
		return nil, fmt.Errorf("configure public MinIO endpoint: %w", err)
	}
	return &MinIOStorage{client: client, signer: signer, bucket: bucket}, nil
}

func ensureMinIOBucket(ctx context.Context, client *minio.Client, bucket string) error {
	exists, err := client.BucketExists(ctx, bucket)
	if err != nil {
		return fmt.Errorf("check MinIO bucket %q: %w", bucket, err)
	}
	if exists {
		return nil
	}
	if err := client.MakeBucket(ctx, bucket, minio.MakeBucketOptions{}); err != nil && minio.ToErrorResponse(err).Code != "BucketAlreadyOwnedByYou" {
		return fmt.Errorf("create MinIO bucket %q: %w", bucket, err)
	}
	return nil
}

func (s *MinIOStorage) PhotoURL(ctx context.Context, key string) (string, error) {
	link, err := s.signer.PresignedGetObject(ctx, s.bucket, key, lifetime, nil)
	if err != nil {
		return "", err
	}
	return link.String(), nil
}

func (s *MinIOStorage) Put(
	ctx context.Context,
	key string,
	reader io.Reader,
	size int64,
	contentType string,
) error {
	_, err := s.client.PutObject(
		ctx,
		s.bucket,
		key,
		reader,
		size,
		minio.PutObjectOptions{ContentType: contentType},
	)

	return err
}

func (s *MinIOStorage) Remove(ctx context.Context, key string) error {
	return s.client.RemoveObject(ctx, s.bucket, key, minio.RemoveObjectOptions{})
}
