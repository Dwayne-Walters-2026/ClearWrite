targetScope = 'resourceGroup'

param location string = resourceGroup().location
@minLength(2)
@maxLength(32)
param appName string = 'clearwrite-grammar'
param environmentName string = '${appName}-env'
param registryName string
param identityName string = 'clearwrite-image-pull'
@description('Immutable image tag built from the Git commit SHA.')
param imageTag string
@secure()
@minLength(24)
@maxLength(256)
param serviceToken string
@allowed([0, 1])
@description('1 keeps Java warm; 0 saves compute during idle periods but adds cold starts.')
param minReplicas int = 1

resource registry 'Microsoft.ContainerRegistry/registries@2025-11-01' existing = { name: registryName }
resource identity 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' existing = { name: identityName }
resource environment 'Microsoft.App/managedEnvironments@2025-01-01' = {
  name: environmentName
  location: location
  properties: {
    // No workspace or application-level draft logging is configured.
    appLogsConfiguration: { destination: 'none' }
    workloadProfiles: [{ name: 'Consumption', workloadProfileType: 'Consumption' }]
  }
}
var publicHost = '${appName}.${environment.properties.defaultDomain}'
resource app 'Microsoft.App/containerApps@2025-01-01' = {
  name: appName
  location: location
  identity: {
    type: 'UserAssigned'
    userAssignedIdentities: { '${identity.id}': {} }
  }
  properties: {
    managedEnvironmentId: environment.id
    workloadProfileName: 'Consumption'
    configuration: {
      activeRevisionsMode: 'Single'
      ingress: {
        external: true
        allowInsecure: false
        targetPort: 8765
        transport: 'http'
      }
      registries: [{ server: registry.properties.loginServer, identity: identity.id }]
      secrets: [{ name: 'grammar-token', value: serviceToken }]
    }
    template: {
      containers: [{
        name: 'grammar'
        image: '${registry.properties.loginServer}/clearwrite/grammar:${imageTag}'
        resources: { cpu: 1, memory: '2Gi' }
        env: [
          { name: 'CLEARWRITE_MODE', value: 'cloud' }
          { name: 'CLEARWRITE_BIND', value: '0.0.0.0' }
          { name: 'PORT', value: '8765' }
          { name: 'CLEARWRITE_ALLOWED_HOSTS', value: publicHost }
          { name: 'CLEARWRITE_SERVICE_TOKEN', secretRef: 'grammar-token' }
        ]
        probes: [
          {
            type: 'Startup'
            httpGet: { path: '/livez', port: 8765, scheme: 'HTTP' }
            periodSeconds: 15
            timeoutSeconds: 2
            failureThreshold: 10
          }
          {
            type: 'Readiness'
            httpGet: { path: '/readyz', port: 8765, scheme: 'HTTP' }
            periodSeconds: 10
            timeoutSeconds: 3
            failureThreshold: 3
          }
          {
            type: 'Liveness'
            httpGet: { path: '/livez', port: 8765, scheme: 'HTTP' }
            periodSeconds: 15
            timeoutSeconds: 2
            failureThreshold: 3
          }
        ]
      }]
      // Quota/concurrency limits are in-memory. Keep one replica for this private pilot.
      scale: { minReplicas: minReplicas, maxReplicas: 1 }
    }
  }
}
output serviceOrigin string = 'https://${app.properties.configuration.ingress.fqdn}'
output containerAppName string = app.name
