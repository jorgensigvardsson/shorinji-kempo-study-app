// Shorinji Kempo App — staging Azure infrastructure
//
// Mirrors main.bicep (Container Apps Environment + auth + persistence
// services) but does NOT provision its own Cosmos DB account. Azure allows
// only one free-tier Cosmos account per subscription, and main.bicep already
// uses it, so this deploys a second database (named by the cosmosDatabase
// parameter) into that *same* account via modules/cosmos-database.bicep,
// cross-resource-group into the account's own resource group. Everything
// else — Container Apps environment, auth app, persistence app — lives in
// this deployment's own resource group, fully isolated from prod.
//
// Usage:
//   az deployment group create \
//     --resource-group sk-study-app-staging \
//     --template-file infrastructure/main-staging.bicep \
//     --parameters @infrastructure/main-staging.parameters.json

@description('Short name prefix for all resources in this resource group (e.g. "sk-study-app-staging")')
param namePrefix string

@description('Azure region for all resources')
param location string = resourceGroup().location

@description('Name of the existing Cosmos DB account to share with prod')
param cosmosAccountName string

@description('Resource group the existing Cosmos DB account lives in')
param cosmosResourceGroup string

@description('Cosmos DB database name for this environment (must differ from prod\'s to keep data isolated)')
param cosmosDatabase string = 'shorinji-staging'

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

@description('RSA private key for JWT signing (PEM-encoded; generate with openssl genrsa 2048). Kept separate from prod\'s key.')
@secure()
param signingKeyPem string

@description('Public URL of the frontend app, used as the OAuth post-login redirect target')
param frontendUrl string

@description('Custom hostname for the auth service (e.g. auth.app-staging.shorinjikempo.net)')
param authCustomDomain string = ''

@description('Custom hostname for the persistence service (e.g. persistence.app-staging.shorinjikempo.net)')
param persistenceCustomDomain string = ''

@description('True when the browser reaches the backends on the frontend\'s own origin, through the service proxy on the web host (NODE-PROXY.md): the OAuth redirect URIs and the published service URLs then use frontendUrl, and the apps carry no custom domains.')
param servedThroughProxy bool = false

@description('Token issuer (iss). Only an identifier, compared by auth and persistence; nothing fetches it (persistence reaches auth at its Azure name, AUTH_SERVICE_URL). Empty: the public auth URL, as before the proxy. Kept fixed across the switch so tokens issued before it stay valid.')
param issuerUrl string = ''

@description('Cookie Domain attribute for cross-subdomain sharing (e.g. .app-staging.shorinjikempo.net). Must be a parent of both the frontend origin and the service hostnames, or SameSite=Lax cookies will not be sent.')
param cookieDomain string = ''

// ── Web Push (VAPID) ──────────────────────────────────────────────────────────

@description('VAPID public key (base64url). Empty disables Web Push.')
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
// Staging gets its own workspace rather than sharing production's: the point of
// reading these logs is usually to find out what a release did, and two
// environments in one table would make that harder, not cheaper. See
// modules/log-analytics.bicep.

@description('Days to keep container logs')
param logRetentionDays int = 30

@description('Hard ceiling on log ingestion per day, in GB. A string because ARM has no decimal parameter type; Azure refuses anything under 0.023.')
param logDailyQuotaGb string = '0.023'

@description('Hard ceiling on Application Insights ingestion per day, in GB. Its own cap, so a runaway browser cannot crowd out container logs. 1 GB is far above the expected volume and is there to bound a mistake, not to budget for one.')
param appInsightsDailyQuotaGb int = 1

// ── Modules ───────────────────────────────────────────────────────────────────

// Adds this environment's database to prod's existing free-tier Cosmos
// account instead of provisioning a second account. Deployed into the
// account's own resource group even though the rest of this template targets
// sk-study-app-staging — the deploy principal needs write access there too.
module cosmosDatabaseModule 'modules/cosmos-database.bicep' = {
  name: 'cosmos-database-staging'
  scope: resourceGroup(cosmosResourceGroup)
  params: {
    accountName: cosmosAccountName
    databaseName: cosmosDatabase
  }
}

// Obtain the Cosmos primary key via listKeys() on an existing reference,
// scoped to the account's own resource group — same approach as main.bicep,
// just cross-resource-group. Keeps the key out of deployment history (module
// outputs are plain text).
resource cosmosAccountRef 'Microsoft.DocumentDB/databaseAccounts@2023-04-15' existing = {
  name: cosmosAccountName
  scope: resourceGroup(cosmosResourceGroup)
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

// Browser usage telemetry — an experiment, staging only, deliberately not in
// main.bicep. See modules/app-insights.bicep and frontend/src/telemetry.ts.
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
    cosmosEndpoint: cosmosAccountRef.properties.documentEndpoint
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
    // No appInsightsResourceId: the usage statistics page is production's alone.
    // Left out, the auth app gets no managed identity and no read access to
    // telemetry, and GET /auth/admin/usage answers that it is not configured.
  }
  dependsOn: [
    cosmosDatabaseModule
  ]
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
    cosmosEndpoint: cosmosAccountRef.properties.documentEndpoint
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
  // authApp is in here purely to keep the two custom-domain bindings apart. Both apps
  // bind a domain to the same Container Apps environment, and Azure allows only one
  // such modification at a time per environment — so deploying them in parallel is a
  // coin flip, and the loser fails the whole deployment with CustomDomainLockConflict.
  // Costs a little deploy time; removes a random failure that has needed a manual
  // re-run more than once.
  dependsOn: [
    cosmosDatabaseModule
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
// Consumed by the frontend build (see deploy-staging.yml). Not a credential — it
// ships inside the bundle and is visible to anyone who opens developer tools — but
// it is what switches the telemetry on, and its absence is what compiles it out.
output appInsightsConnectionString string = appInsights.outputs.connectionString
output cosmosEndpoint string = cosmosAccountRef.properties.documentEndpoint
