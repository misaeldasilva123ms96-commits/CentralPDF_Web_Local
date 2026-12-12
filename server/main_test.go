package main

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestPdfOpenAccessWorkerPolicy(t *testing.T) {
	for _, path := range []string{"/", "/assets/js/app.js", "/assets/js/pdf-open-access-worker.js?v=1", "/vendor/tesseract/worker.min.js?v=1", "/vendor/tesseract/tesseract.min.js", "/vendor/tesseract/worker.min.js.bak"} {
		response := httptest.NewRecorder()
		newHandler(t.TempDir()).ServeHTTP(response, httptest.NewRequest(http.MethodGet, path, nil))
		policy := response.Header().Get("Content-Security-Policy")
		worker := path == "/assets/js/pdf-open-access-worker.js?v=1" || path == "/vendor/tesseract/worker.min.js?v=1"
		if strings.Contains(policy, "'wasm-unsafe-eval'") != worker {
			t.Errorf("unexpected WASM policy for %s: %s", path, policy)
		}
		if strings.Contains(policy, "'unsafe-eval'") {
			t.Errorf("JavaScript eval must stay blocked: %s", path)
		}
		if worker && (!strings.Contains(policy, "connect-src 'self';") || !strings.Contains(policy, "worker-src 'none'")) {
			t.Errorf("worker must remain isolated from remote hosts and child workers: %s", policy)
		}
	}
}

func TestHealthAllowsOnlyGet(t *testing.T) {
	handler := newHandler(t.TempDir())

	get := httptest.NewRecorder()
	handler.ServeHTTP(get, httptest.NewRequest(http.MethodGet, "/__health", nil))
	if get.Code != http.StatusOK {
		t.Fatalf("GET /__health = %d, want %d", get.Code, http.StatusOK)
	}

	post := httptest.NewRecorder()
	handler.ServeHTTP(post, httptest.NewRequest(http.MethodPost, "/__health", nil))
	if post.Code != http.StatusMethodNotAllowed {
		t.Fatalf("POST /__health = %d, want %d", post.Code, http.StatusMethodNotAllowed)
	}
}

func TestShutdownEndpointIsNotExposed(t *testing.T) {
	handler := newHandler(t.TempDir())
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, httptest.NewRequest(http.MethodPost, "/__shutdown", nil))
	if response.Code != http.StatusNotFound {
		t.Fatalf("POST /__shutdown = %d, want %d", response.Code, http.StatusNotFound)
	}
}

func TestStaticSecurityHeaders(t *testing.T) {
	handler := newHandler(t.TempDir())
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, httptest.NewRequest(http.MethodGet, "/", nil))

	for header, want := range map[string]string{
		"X-Content-Type-Options": "nosniff",
		"X-Frame-Options":        "SAMEORIGIN",
		"Referrer-Policy":        "no-referrer",
		"Permissions-Policy":     "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
	} {
		if got := response.Header().Get(header); got != want {
			t.Errorf("%s = %q, want %q", header, got, want)
		}
	}
	if got := response.Header().Get("Content-Security-Policy"); got == "" {
		t.Error("Content-Security-Policy is missing")
	}
}

func TestModuleMimeType(t *testing.T) {
	root := t.TempDir()
	if err := os.WriteFile(filepath.Join(root, "module.mjs"), []byte("export const ok = true;"), 0o600); err != nil {
		t.Fatal(err)
	}

	response := httptest.NewRecorder()
	newHandler(root).ServeHTTP(response, httptest.NewRequest(http.MethodGet, "/module.mjs", nil))
	if got := response.Header().Get("Content-Type"); !strings.HasPrefix(got, "text/javascript") {
		t.Fatalf("Content-Type = %q, want JavaScript", got)
	}
}

// Local Windows builds must allow the same validated Sentry Cloud destinations
// as the browser transport without permitting arbitrary HTTPS connections.
func TestSentryConnectPolicy(t *testing.T) {
	response := httptest.NewRecorder()
	newHandler(t.TempDir()).ServeHTTP(response, httptest.NewRequest(http.MethodGet, "/", nil))
	policy := response.Header().Get("Content-Security-Policy")
	var connect string
	for _, directive := range strings.Split(policy, ";") {
		if strings.HasPrefix(strings.TrimSpace(directive), "connect-src ") {
			connect = directive
		}
	}
	for _, host := range []string{"https://*.ingest.sentry.io", "https://*.ingest.us.sentry.io", "https://*.ingest.de.sentry.io"} {
		if !strings.Contains(connect, host) {
			t.Errorf("connect-src missing %s", host)
		}
	}
	for _, token := range strings.Fields(connect) {
		if token == "https:" || token == "*" {
			t.Errorf("overbroad connect-src: %s", token)
		}
	}
}
