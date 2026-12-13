// Container App for the auth service (backend/auth).
// Consumption plan. Scales to zero when idle to save cost; an HTTP scale rule
// wakes it on demand (maxReplicas is capped at 1, so this never scales past a
// single replica).

@description('Name of the Container App')
param name string

@description('Azure region')
param location string = resourceGroup().location

@description('Resource ID of the Container Apps Environment')
param environmentId string

@description('Full container image reference, e.g. myregistry.azurecr.io/auth:latest')
param image string

@description('JWT issuer URL (public URL of this app)')
param issuerUrl string

@description('Frontend origin to redirect to after login')
param frontendUrl string

@description('Cosmos DB endpoint')
param cosmosEndpoint string

@description('Cosmos DB primary key')
@secure()
param cosmosKey string

@description('Cosmos DB database name')
param cosmosDatabase string

@description('Google OAuth client ID')
param googleClientId string = ''

@description('Google OAuth client secret')
@secure()
param googleClientSecret string = ''

@description('Google OAuth redirect URI')
param googleRedirectUri string = ''

@description('Microsoft OAuth client ID')
param microsoftClientId string = ''

@description('Microsoft OAuth client secret')
@secure()
param microsoftClientSecret string = ''

@description('Microsoft OAuth redirect URI')
param microsoftRedirectUri string = ''

@description('RSA private key PEM (injected as a secret; use SERVICE_KEY_PEM env var)')
@secure()
param signingKeyPem string

@description('Custom domain hostname (e.g. auth.app.shorinjikempo.net). Leave empty to use the default ACA FQDN.')
param customDomain string = ''

@description('Secret shared with the service proxy on the web host (NODE-PROXY.md, item 4). With it, a request from the proxy is rate-limited by the client it names. Empty: every request is limited by its own address.')
@secure()
param serviceProxyToken string = ''

@description('Cookie Domain attribute for cross-subdomain sharing (e.g. .app.shorinjikempo.net). Leave empty for host-only cookies.')
param cookieDomain string = ''

@description('SMTP relay hostname (empty disables email; codes are logged instead)')
param smtpHost string = ''

@description('SMTP relay port')
param smtpPort string = '587'

@description('SMTP username (empty disables authentication)')
param smtpUsername string = ''

@description('SMTP password')
@secure()
param smtpPassword string = ''

@description('Sender address for verification emails, optionally with a display name')
param smtpFrom string = ''

@description('Connection security: starttls, implicit, or none')
param smtpTls string = 'starttls'

@description('Comma-separated recipient(s) for POST /auth/feedback. Empty disables the endpoint.')
param feedbackEmail string = ''

@description('Resource ID of the Application Insights component the usage page reads from. Empty disables GET /auth/admin/usage, and with it the managed identity.')
param appInsightsResourceId string = ''

var readsUsage = !empty(appInsightsResourceId)

resource authApp 'Microsoft.App/containerApps@2023-05-01' = {
  name: name
  location: location
  // The one thing this identity is for is reading usage telemetry back out of
  // Application Insights, which takes an Entra identity and accepts no key. Mail
  // goes out over SMTP with a password and Cosmos is reached with an account key,
  // so neither uses it. What it may read is granted in app-insights-reader.bicep,
  // scoped to that one component.
  //
  // Where the usage page is switched off — staging — there is nothing for an
  // identity to do, so there is none: 'None' stated explicitly, so a deploy also
  // detaches one left behind.
  identity: {
    type: readsUsage ? 'SystemAssigned' : 'None'
  }
  properties: {
    environmentId: environmentId
    configuration: {
      ingress: {
        external: true
        targetPort: 8081
        transport: 'http'
        customDomains: empty(customDomain) ? [] : [
          {
            name: customDomain
            bindingType: 'Disabled'
          }
        ]
      }
      secrets: concat([
        { name: 'cosmos-key',             value: cosmosKey }
        { name: 'google-client-secret',   value: googleClientSecret }
        { name: 'microsoft-client-secret', value: microsoftClientSecret }
        { name: 'signing-key-pem',        value: signingKeyPem }
        { name: 'smtp-password',          value: smtpPassword }
      ], !empty(serviceProxyToken) ? [
        { name: 'service-proxy-token',    value: serviceProxyToken }
      ] : [])
    }
    template: {
      scale: {
        minReplicas: 0 // scaled to zero when idle
        maxReplicas: 1 // auth service has in-process OIDC pending state; single replica required
        rules: [
          {
            // HTTP scaler: wake the app on incoming traffic. maxReplicas is
            // already capped at 1, so this can only ever bring up the single
            // allowed replica, never scale beyond it.
            name: 'http-wakeup'
            http: {
              metadata: {
                concurrentRequests: '10'
              }
            }
          }
        ]
      }
      containers: [
        {
          name: 'auth'
          image: image
          resources: {
            cpu: json('0.25')
            memory: '0.5Gi'
          }
          env: concat([
            { name: 'SERVICE_LISTEN_ADDRESS',        value: ':8081' }
            { name: 'SERVICE_ISSUER',                value: issuerUrl }
            { name: 'SERVICE_FRONTEND_URL',          value: frontendUrl }
            { name: 'SERVICE_KEY_PEM',               secretRef: 'signing-key-pem' }
            { name: 'COSMOS_ENDPOINT',               value: cosmosEndpoint }
            { name: 'COSMOS_KEY',                    secretRef: 'cosmos-key' }
            { name: 'COSMOS_DATABASE',               value: cosmosDatabase }
            { name: 'COSMOS_USERS_CONTAINER',        value: 'users' }
            { name: 'COSMOS_IDENTITY_INDEX_CONTAINER', value: 'identity_index' }
            { name: 'COSMOS_TOKENS_CONTAINER',       value: 'refresh_tokens' }
            { name: 'SERVICE_COOKIE_DOMAIN',         value: cookieDomain }
            { name: 'GOOGLE_CLIENT_ID',              value: googleClientId }
            { name: 'GOOGLE_CLIENT_SECRET',          secretRef: 'google-client-secret' }
            { name: 'GOOGLE_REDIRECT_URI',           value: googleRedirectUri }
            { name: 'MICROSOFT_CLIENT_ID',           value: microsoftClientId }
            { name: 'MICROSOFT_CLIENT_SECRET',       secretRef: 'microsoft-client-secret' }
            { name: 'MICROSOFT_REDIRECT_URI',        value: microsoftRedirectUri }
            { name: 'SMTP_HOST',                     value: smtpHost }
            { name: 'SMTP_PORT',                     value: smtpPort }
            { name: 'SMTP_USERNAME',                 value: smtpUsername }
            { name: 'SMTP_PASSWORD',                 secretRef: 'smtp-password' }
            { name: 'SMTP_FROM',                     value: smtpFrom }
            { name: 'SMTP_TLS',                      value: smtpTls }
            { name: 'FEEDBACK_EMAIL',                value: feedbackEmail }
            { name: 'APPINSIGHTS_RESOURCE_ID',       value: appInsightsResourceId }
          ], !empty(serviceProxyToken) ? [
            { name: 'SERVICE_PROXY_TOKEN',           secretRef: 'service-proxy-token' }
          ] : [])
        }
      ]
    }
  }
}

output fqdn string = authApp.properties.configuration.ingress.fqdn
// Empty where there is no identity; only main.bicep, which switches usage on,
// reads it.
output principalId string = readsUsage ? authApp.identity.principalId : ''
