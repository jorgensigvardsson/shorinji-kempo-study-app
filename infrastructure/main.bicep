// Shorinji Kempo App — Azure infrastructure
//
// Deploys:
//   • Cosmos DB account (free tier) with all required containers
//   • Container Apps Environment (consumption plan)
//   • auth service Container App        (backend/auth)
//   • persistence service Container App (backend/persistence)
//
// With servedThroughProxy (see NODE-PROXY.md) the apps carry no custom domains:
// the site's own origin reaches them through the service proxy on the web host.
//
// Usage:
//   az deployment group create \
//     --resource-group <rg> \
//     --template-file infrastructure/main.bicep \
//     --parameters @infrastructure/main.parameters.json

@description('Short name prefix for all resources (e.g. "skempo")')
param namePrefix string

@description('Azure region for all resources')
param location string = resourceGroup().location

@description('Cosmos DB account name (must be globally unique; defaults to namePrefix + "-cosmos")')
param cosmosAccountName string = '${namePrefix}-cosmos'

@description('Cosmos DB database name')
param cosmosDatabase string = 'shorinji'

// ── Container images ──────────────────────────────────────────────────────────

@description('Auth service container image reference')
param authImage string

@description('Persistence service container image reference')
param persistenceImage string

// ── Auth service: OIDC provider credentials ───────────────────────────────────

@description('Google OAuth client ID')
param googleClientId string = ''

@description('Google OAuth client secret')
@secure()
param googleClientSecret string = ''

@description('Microsoft OAuth client ID')
param microsoftClientId string = ''

@description('Microsoft OAuth client secret')
@secure()
param microsoftClientSecret string = ''

@description('RSA private key for JWT signing (PEM-encoded; generate with openssl genrsa 2048)')
@secure()
param signingKeyPem string

@description('Public URL of the frontend app, used as the OAuth post-login redirect target')
param frontendUrl string

@description('Custom hostname for the auth service (e.g. auth.app.shorinjikempo.net)')
param authCustomDomain string = ''

@description('Custom hostname for the persistence service (e.g. persistence.app.shorinjikempo.net)')
param persistenceCustomDomain string = ''

@description('True when the browser reaches the backends on the frontend\'s own origin, through the service proxy on the web host (NODE-PROXY.md): the OAuth redirect URIs and the published service URLs then use frontendUrl, and the apps carry no custom domains.')
param servedThroughProxy bool = false

@description('Token issuer (iss). Only an identifier, compared by auth and persistence; nothing fetches it (persistence reaches auth at its Azure name, AUTH_SERVICE_URL). Empty: the public auth URL, as before the proxy. Kept fixed across the switch so tokens issued before it stay valid.')
param issuerUrl string = ''

@description('Cookie Domain attribute for cross-subdomain sharing (e.g. .app.shorinjikempo.net). Must be a parent of both the frontend origin and the service hostnames, or SameSite=Lax cookies will not be sent.')
param cookieDomain string = ''

// ── Web Push (VAPID) ──────────────────────────────────────────────────────────

@description('VAPID public key (base64url). Empty disables Web Push. Generate with `npx web-push generate-vapid-keys`.')
param vapidPublicKey string = ''

@description('VAPID private key (base64url)')
@secure()
param vapidPrivateKey string = ''

@description('VAPID subject (mailto: or site URL) required by the Web Push protocol')
param vapidSubject string = ''

@description('Bearer token authorizing POST /push/broadcast. Empty disables broadcast.')
@secure()
param pushAdminToken string = ''

@description('Secret shared with the service proxy on the web host, so the backends rate-limit each client behind it separately (NODE-PROXY.md, item 4). From the SERVICE_PROXY_TOKEN repository secret. Empty: no request may name its client.')
@secure()
param serviceProxyToken string = ''

// ── Email (SMTP) ──────────────────────────────────────────────────────────────
// Verification codes go out through an ordinary SMTP relay. The pipeline feeds
// the host, port, username and sender in as repo variables and the password as a
// repo secret. Empty smtpHost disables sending (codes are logged instead).

@description('SMTP relay hostname. Empty disables email (codes are logged instead).')
param smtpHost string = ''

@description('SMTP relay port: 587 for STARTTLS, 465 for implicit TLS')
param smtpPort string = '587'

@description('SMTP username. Empty disables authentication.')
param smtpUsername string = ''

@description('SMTP password')
@secure()
param smtpPassword string = ''

@description('Sender address, optionally with a display name: "Shorinji Kempo <noreply@example.com>"')
param smtpFrom string = ''

@description('Connection security: starttls (explicit, port 587), implicit (SMTPS, port 465), or none')
@allowed([
  'starttls'
  'implicit'
  'none'
])
param smtpTls string = 'starttls'

// ── Feedback ────────────────────────────────────────────────────────────────
// In-app feedback submissions (POST /auth/feedback) are relayed by the auth
// service over the SMTP relay configured above. Empty disables the endpoint.

@description('Comma-separated recipient(s) for feedback submissions.')
param feedbackEmail string = ''

// ── Logging ───────────────────────────────────────────────────────────────────
// Both services write to stdout; the environment decides whether anyone can ever
// read it. See modules/log-analytics.bicep for what this costs and why the cap
// is where it is.

@description('Days to keep container logs')
param logRetentionDays int = 30

@description('Hard ceiling on log ingestion per day, in GB. A string because ARM has no decimal parameter type; Azure refuses anything under 0.023.')
param logDailyQuotaGb string = '0.023'

@description('Hard ceiling on Application Insights ingestion per day, in GB. Measured usage is a fraction of a megabyte a day, so this is a backstop against a mistake — a reporting loop, or somebody posting to the public ingestion address — rather than a budget.')
param appInsightsDailyQuotaGb int = 1

// ── Modules ───────────────────────────────────────────────────────────────────

module cosmos 'modules/cosmos.bicep' = {
  name: 'cosmos'
  params: {
    accountName: cosmosAccountName
    location: location
    databaseName: cosmosDatabase
  }
}

// Obtain the Cosmos primary key via listKeys() on an existing reference.
// This keeps the key out of deployment history (module outputs are plain text).
resource cosmosAccountRef 'Microsoft.DocumentDB/databaseAccounts@2023-04-15' existing = {
  name: cosmosAccountName
}

module logAnalytics 'modules/log-analytics.bicep' = {
  name: 'log-analytics'
  params: {
    name: '${namePrefix}-logs'
    location: location
    retentionDays: logRetentionDays
    dailyQuotaGb: logDailyQuotaGb
  }
}

// Browser usage telemetry. Measured on staging before it came here: 620 billed
// bytes per event, at most one an hour per device, which for this membership is a
// fraction of a megabyte a day. It shares the workspace above, so that volume does
// count against the workspace's daily cap alongside the container logs — with the
// arithmetic as it stands there is a great deal of headroom, but the two are now
// drawing on one budget and it is worth remembering which.
module appInsights 'modules/app-insights.bicep' = {
  name: 'app-insights'
  params: {
    name: '${namePrefix}-insights'
    location: location
    logAnalyticsWorkspaceId: logAnalytics.outputs.workspaceId
    dailyQuotaGb: appInsightsDailyQuotaGb
  }
}

module containerEnv 'modules/container-apps-env.bicep' = {
  name: 'container-apps-env'
  params: {
    name: namePrefix
    location: location
    logAnalyticsWorkspaceId: logAnalytics.outputs.workspaceId
  }
}

// The apps' own Azure origins: always reachable, whatever else is configured.
var authAzureUrl        = 'https://${namePrefix}-auth.${containerEnv.outputs.defaultDomain}'
var persistenceAzureUrl = 'https://${namePrefix}-persistence.${containerEnv.outputs.defaultDomain}'

// Where the browser reaches each service: the frontend's own origin behind the
// service proxy, otherwise the custom domain, otherwise the Azure name.
var authBaseUrl        = servedThroughProxy ? frontendUrl : (empty(authCustomDomain)        ? authAzureUrl        : 'https://${authCustomDomain}')
var persistenceBaseUrl = servedThroughProxy ? frontendUrl : (empty(persistenceCustomDomain) ? persistenceAzureUrl : 'https://${persistenceCustomDomain}')

var tokenIssuer = empty(issuerUrl) ? authBaseUrl : issuerUrl

module authApp 'modules/auth-app.bicep' = {
  name: 'auth-app'
  params: {
    name: '${namePrefix}-auth'
    location: location
    environmentId: containerEnv.outputs.environmentId
    image: authImage
    issuerUrl: tokenIssuer
    frontendUrl: frontendUrl
    cosmosEndpoint: cosmos.outputs.endpoint
    cosmosKey: cosmosAccountRef.listKeys().primaryMasterKey
    cosmosDatabase: cosmosDatabase
    googleClientId: googleClientId
    googleClientSecret: googleClientSecret
    googleRedirectUri: '${authBaseUrl}/auth/callback'
    microsoftClientId: microsoftClientId
    microsoftClientSecret: microsoftClientSecret
    microsoftRedirectUri: '${authBaseUrl}/auth/callback'
    signingKeyPem: signingKeyPem
    customDomain: servedThroughProxy ? '' : authCustomDomain
    cookieDomain: cookieDomain
    serviceProxyToken: serviceProxyToken
    smtpHost: smtpHost
    smtpPort: smtpPort
    smtpUsername: smtpUsername
    smtpPassword: smtpPassword
    smtpFrom: smtpFrom
    smtpTls: smtpTls
    feedbackEmail: feedbackEmail
    appInsightsResourceId: appInsights.outputs.resourceId
  }
}

// The auth service reads usage telemetry back for the technical admin's usage
// page, with its own managed identity and no credential anywhere.
module authReadsTelemetry 'modules/app-insights-reader.bicep' = {
  name: 'auth-reads-telemetry'
  params: {
    componentName: '${namePrefix}-insights'
    // Waiting on authApp is also waiting on appInsights, whose id it is handed.
    principalId: authApp.outputs.principalId
  }
}

// Once a week, the finished weeks of usage are copied out of Application
// Insights — which forgets after 30 days — into the usage_history container,
// where they are kept. Production only, like the usage page it feeds.
module usageSnapshotJob 'modules/usage-snapshot-job.bicep' = {
  name: 'usage-snapshot-job'
  params: {
    name: '${namePrefix}-usage-snapshot'
    location: location
    environmentId: containerEnv.outputs.environmentId
    image: authImage
    cosmosEndpoint: cosmos.outputs.endpoint
    cosmosKey: cosmosAccountRef.listKeys().primaryMasterKey
    cosmosDatabase: cosmosDatabase
    appInsightsResourceId: appInsights.outputs.resourceId
  }
}

module usageSnapshotReadsTelemetry 'modules/app-insights-reader.bicep' = {
  name: 'usage-snapshot-reads-telemetry'
  params: {
    componentName: '${namePrefix}-insights'
    principalId: usageSnapshotJob.outputs.principalId
  }
}

module persistenceApp 'modules/persistence-app.bicep' = {
  name: 'persistence-app'
  params: {
    name: '${namePrefix}-persistence'
    location: location
    environmentId: containerEnv.outputs.environmentId
    image: persistenceImage
    // Server to server: the JWKS and push audiences come straight from auth,
    // never through the web host.
    authServiceUrl: authAzureUrl
    authIssuerUrl: tokenIssuer
    cosmosEndpoint: cosmos.outputs.endpoint
    cosmosKey: cosmosAccountRef.listKeys().primaryMasterKey
    cosmosDatabase: cosmosDatabase
    customDomain: servedThroughProxy ? '' : persistenceCustomDomain
    frontendUrl: frontendUrl
    vapidPublicKey: vapidPublicKey
    vapidPrivateKey: vapidPrivateKey
    vapidSubject: vapidSubject
    pushAdminToken: pushAdminToken
    serviceProxyToken: serviceProxyToken
  }
  // Serialized behind authApp purely to keep the two custom-domain bindings apart.
  // Both apps bind a domain to the same Container Apps environment, and Azure allows
  // only one such modification at a time per environment — so deploying them in
  // parallel is a coin flip, and the loser fails the whole deployment with
  // CustomDomainLockConflict. Costs a little deploy time; removes a random failure
  // that has needed a manual re-run more than once.
  dependsOn: [
    authApp
  ]
}

// ── Outputs ───────────────────────────────────────────────────────────────────

output authServiceUrl string = authBaseUrl
output persistenceServiceUrl string = persistenceBaseUrl
// The apps' own Azure hostnames, whatever custom domains are set. The service
// proxy on the web host forwards to these; the deploy writes them into its
// origins.json (see NODE-PROXY.md).
output authAzureUrl string = authAzureUrl
output persistenceAzureUrl string = persistenceAzureUrl
// Consumed by the frontend build (see deploy.yml). Not a credential — it ships
// inside the bundle and is visible to anyone who opens developer tools — but it is
// what switches telemetry on, and its absence is what compiles it out entirely.
output appInsightsConnectionString string = appInsights.outputs.connectionString
output cosmosEndpoint string = cosmos.outputs.endpoint
