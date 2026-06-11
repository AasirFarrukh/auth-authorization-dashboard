let _config = null;

async function getKeycloakClient() {
  if (_config) return _config;
  const { discovery, allowInsecureRequests } = await import('openid-client');
  _config = await discovery(
    new URL(`${process.env.KEYCLOAK_URL}/realms/${process.env.KEYCLOAK_REALM}`),
    process.env.KEYCLOAK_CLIENT_ID,
    process.env.KEYCLOAK_CLIENT_SECRET,
    undefined,
    { execute: [allowInsecureRequests] }
  );
  return _config;
}

module.exports = { getKeycloakClient };
