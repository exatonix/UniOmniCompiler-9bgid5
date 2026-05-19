// Stub for expo-auth-session when package resolution fails (broken index.js entry point)
// Provides no-op implementations of all commonly used AuthSession APIs

const { maybeCompleteAuthSession } = require('./expo-web-browser');

const AuthRequest = class {
  constructor(config) { this.config = config; }
  async makeAuthUrlAsync(discovery) { return ''; }
  async promptAsync(discovery, options) { return { type: 'cancel' }; }
};

module.exports = {
  // Core auth session functions
  startAsync: async (options) => ({ type: 'cancel' }),
  dismissAsync: async () => {},

  // Auth request
  AuthRequest,
  useAuthRequest: (config, discovery) => [null, null, async () => ({ type: 'cancel' })],

  // Code exchange
  exchangeCodeAsync: async (config, discovery) => ({ accessToken: '', tokenType: '', expiresIn: 0, refreshToken: '' }),
  refreshAsync: async (config, discovery) => ({ accessToken: '', tokenType: '' }),
  revokeAsync: async (config, discovery) => true,

  // Discovery
  fetchDiscoveryAsync: async (issuer) => ({
    authorizationEndpoint: '',
    tokenEndpoint: '',
    revocationEndpoint: '',
    userInfoEndpoint: '',
  }),
  useAutoDiscovery: (issuer) => null,

  // PKCE
  generateHintAsync: async () => '',

  // Types / enums
  ResponseType: {
    Code: 'code',
    Token: 'token',
    IdToken: 'id_token',
  },
  CodeChallengeMethod: {
    S256: 'S256',
    Plain: 'plain',
  },
  Prompt: {
    None: 'none',
    Login: 'login',
    Consent: 'consent',
    SelectAccount: 'select_account',
  },
  TokenTypeHint: {
    AccessToken: 'access_token',
    RefreshToken: 'refresh_token',
  },
  GrantType: {
    AuthorizationCode: 'authorization_code',
    RefreshToken: 'refresh_token',
    ClientCredentials: 'client_credentials',
  },

  // Google / Apple / Facebook provider helpers
  Google: {
    clientId: '',
    discovery: null,
    useIdTokenAuthRequest: () => [null, null, async () => ({ type: 'cancel' })],
    useAuthRequest: () => [null, null, async () => ({ type: 'cancel' })],
  },

  // maybeCompleteAuthSession re-exported from web-browser stub
  maybeCompleteAuthSession: (options) => ({ type: 'failed', message: 'expo-auth-session stub' }),
};
