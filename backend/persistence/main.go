package main

import (
	"context"
	"flag"
	"log"
	"net/http"
	"os/signal"
	"syscall"
	"time"

	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/persistence/internal/api"
	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/persistence/internal/authclient"
	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/persistence/internal/jwks"
	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/persistence/internal/push"
	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/persistence/internal/store"
	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/shared/envutil"
	"github.com/jorgensigvardsson/shorinji-kempo-study-app/backend/shared/ratelimit"
)

func main() {
	// Flag name             Env var                    Default
	addr            := flag.String("addr",               envutil.String("SERVICE_LISTEN_ADDRESS", ":8080"),                                        "listen address")
	storage         := flag.String("storage",            envutil.String("SERVICE_STORAGE",        "file"),                                         "storage backend: file | cosmosdb")
	dataDir         := flag.String("data-dir",           envutil.String("SERVICE_DATA_DIR",       "data"),                                         "directory for document storage (file backend)")
	frontendURL     := flag.String("frontend-url",       envutil.String("SERVICE_FRONTEND_URL",   "http://localhost:5173"),                        "frontend origin for CORS")
	jwksURL         := flag.String("jwks-url",           envutil.String("AUTH_JWKS_URL",          "http://localhost:8081/.well-known/jwks.json"),  "auth service JWKS endpoint")
	authIssuerURL   := flag.String("auth-issuer-url",    envutil.String("AUTH_ISSUER_URL",         "http://localhost:8081"),                         "expected JWT issuer (must match auth service SERVICE_ISSUER)")
	authServiceURL  := flag.String("auth-service-url",   envutil.String("AUTH_SERVICE_URL",        "http://localhost:8081"),                         "auth service origin for server-to-server calls (push audiences)")
	cosmosEndpoint  := flag.String("cosmosdb-endpoint",  envutil.String("COSMOS_DB_ENDPOINT",     ""),                                             "Cosmos DB account endpoint URL")
	cosmosKey       := flag.String("cosmosdb-key",       envutil.String("COSMOS_DB_KEY",          ""),                                             "Cosmos DB account key")
	cosmosDatabase  := flag.String("cosmosdb-database",  envutil.String("COSMOS_DB_DATABASE",     ""),                                             "Cosmos DB database name")
	pushContainer   := flag.String("cosmosdb-push-container", envutil.String("COSMOS_DB_PUSH_CONTAINER", "pushsubscriptions"),                    "Cosmos DB container name for push subscriptions")
	userDataContainer := flag.String("cosmosdb-userdata-container", envutil.String("COSMOS_DB_USERDATA_CONTAINER", "userdata"),                   "Cosmos DB container name for the document store")
	rateLimitRPS    := flag.Float64("rate-limit-rps",    envutil.Float64("RATE_LIMIT_RPS",        2.0),                                            "max requests per second per IP (0 = disabled)")
	rateLimitBurst  := flag.Float64("rate-limit-burst",  envutil.Float64("RATE_LIMIT_BURST",      10.0),                                           "rate limit burst size")
	vapidPublicKey  := flag.String("vapid-public-key",   envutil.String("VAPID_PUBLIC_KEY",       ""),                                             "VAPID public key (base64url); enables push when set with the private key")
	vapidPrivateKey := flag.String("vapid-private-key",  envutil.String("VAPID_PRIVATE_KEY",      ""),                                             "VAPID private key (base64url)")
	vapidSubject    := flag.String("vapid-subject",      envutil.String("VAPID_SUBJECT",          "mailto:jorgen.sigvardsson@gmail.com"),          "VAPID subject (mailto: or site URL)")
	pushAdminToken  := flag.String("push-admin-token",   envutil.String("PUSH_ADMIN_TOKEN",       ""),                                             "bearer token authorizing POST /push/broadcast")

	flag.Parse()

	var s store.UserDataStore
	var pushStore store.PushStore
	switch *storage {
	case "file":
		s = store.NewFileUserDataStore(*dataDir)
		pushStore = store.NewFilePushStore(*dataDir)
	case "cosmosdb":
		if *cosmosEndpoint == "" || *cosmosKey == "" || *cosmosDatabase == "" {
			log.Fatal("cosmosdb backend requires --cosmosdb-endpoint, --cosmosdb-key, and --cosmosdb-database")
		}
		if err := store.ProvisionCosmos(*cosmosEndpoint, *cosmosKey, *cosmosDatabase, *pushContainer, *userDataContainer); err != nil {
			log.Fatalf("cosmos provisioning: %v", err)
		}
		uds, err := store.NewCosmosUserDataStore(*cosmosEndpoint, *cosmosKey, *cosmosDatabase, *userDataContainer)
		if err != nil {
			log.Fatalf("init CosmosDB store: %v", err)
		}
		s = uds
		ps, err := store.NewCosmosPushStore(*cosmosEndpoint, *cosmosKey, *cosmosDatabase, *pushContainer)
		if err != nil {
			log.Fatalf("init CosmosDB push store: %v", err)
		}
		pushStore = ps
	default:
		log.Fatalf("unknown storage backend %q (choose file or cosmosdb)", *storage)
	}

	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	// Non-fatal by design: a JWKS endpoint that is briefly unreachable must not
	// take the service down permanently. See jwks.Cache.Start.
	keyCache := jwks.NewCache(*jwksURL)
	keyCache.Start(ctx)

	limiter := ratelimit.New(*rateLimitRPS, *rateLimitBurst)
	log.Printf("rate limiting: %.1f req/s per IP, burst %d", *rateLimitRPS, int(*rateLimitBurst))
	// The service proxy's secret (NODE-PROXY.md): with it, a request from the
	// proxy is limited by the client it names rather than by the web host's
	// address. Read from the environment only, never a flag: flags show up in
	// process listings.
	if token := envutil.String("SERVICE_PROXY_TOKEN", ""); token != "" {
		limiter.TrustProxyToken(token)
		log.Println("rate limiting: requests from the service proxy are limited per client")
	}

	handler := api.NewHandler(s, keyCache, *frontendURL, *authIssuerURL, limiter)
	if *vapidPublicKey != "" && *vapidPrivateKey != "" {
		sender := push.New(*vapidPublicKey, *vapidPrivateKey, *vapidSubject)
		// The auth service's reachable address, never the issuer: the issuer is
		// only an identifier and may name a host that no longer serves anything
		// (it did, after the switch to the service proxy).
		handler.WithPush(pushStore, sender, *pushAdminToken, authclient.New(*authServiceURL))
		log.Printf("push notifications enabled (broadcast %s)",
			map[bool]string{true: "authorized via PUSH_ADMIN_TOKEN", false: "disabled — no PUSH_ADMIN_TOKEN"}[*pushAdminToken != ""])
	} else {
		log.Print("push notifications disabled — set VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY to enable")
	}

	mux := http.NewServeMux()
	handler.Register(mux)

	srv := &http.Server{
		Addr:              *addr,
		Handler:           mux,
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      30 * time.Second,
		IdleTimeout:       60 * time.Second,
		MaxHeaderBytes:    1 << 20,
	}

	go func() {
		log.Printf("listening on %s", *addr)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("server error: %v", err)
		}
	}()

	<-ctx.Done()
	stop()
	log.Println("shutting down...")

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := srv.Shutdown(shutdownCtx); err != nil {
		log.Fatalf("shutdown error: %v", err)
	}
	log.Println("stopped")
}
