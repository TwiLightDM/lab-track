package databases

import (
	"context"
	"net/url"
	"testing"

	"github.com/minio/minio-go/v7"
	"github.com/minio/minio-go/v7/pkg/credentials"
	"github.com/stretchr/testify/require"
)

func TestMinIOStorage_PhotoURL(t *testing.T) {
	signer, err := minio.New("localhost:9000", &minio.Options{
		Creds:        credentials.NewStaticV4("test-access-key", "test-secret-key", ""),
		Region:       "us-east-1",
		BucketLookup: minio.BucketLookupPath,
	})
	require.NoError(t, err)
	storage := &MinIOStorage{signer: signer, bucket: "lab-track"}
	key := "equipment/42/58dae5f6-d259-4251-94cb-7ca899b6c798"

	link, err := storage.PhotoURL(context.Background(), key)
	require.NoError(t, err)
	parsed, err := url.Parse(link)
	require.NoError(t, err)
	require.Equal(t, "http", parsed.Scheme)
	require.Equal(t, "localhost:9000", parsed.Host)
	require.Equal(t, "/lab-track/"+key, parsed.Path)
	require.Equal(t, "3600", parsed.Query().Get("X-Amz-Expires"))
	require.NotEmpty(t, parsed.Query().Get("X-Amz-Signature"))
}
