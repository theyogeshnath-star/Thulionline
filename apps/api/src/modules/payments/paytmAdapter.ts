export interface PaytmInitiateParams {
  readonly orderId: string;
  readonly amountPaise: number;
  readonly callbackUrl: string;
}

export interface PaytmInitiateResult {
  readonly txnToken: string;
  readonly providerOrderId: string;
  readonly gatewayHost: string;
}

export interface PaytmCallbackPayload {
  readonly orderId: string;
  readonly txnId: string;
  readonly status: 'TXN_SUCCESS' | 'TXN_FAILURE' | 'PENDING';
  readonly amountPaise: number;
  readonly checksum: string;
}

export interface PaytmStatusResult {
  readonly orderId: string;
  readonly status: 'TXN_SUCCESS' | 'TXN_FAILURE' | 'PENDING';
  readonly amountPaise: number;
}

export interface PaytmRefundResult {
  readonly refundId: string;
  readonly status: 'PENDING' | 'SUCCESS' | 'FAILED';
  readonly amountPaise: number;
}

export interface PaytmAdapter {
  readonly mode: 'mock' | 'staging' | 'production';
  initiateTransaction(params: PaytmInitiateParams): Promise<PaytmInitiateResult>;
  signPayload(payload: Omit<PaytmCallbackPayload, 'checksum'>): Promise<string>;
  verifyChecksum(payload: PaytmCallbackPayload): Promise<boolean>;
  fetchTransactionStatus(orderId: string, expectedAmountPaise: number): Promise<PaytmStatusResult>;
  initiateRefund(orderId: string, txnId: string, amountPaise: number): Promise<PaytmRefundResult>;
}

const PAYTM_AES_IV = '@@@@&&&&####$$$$';

async function computeHmacHex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function computePaytmAesChecksum(
  merchantKey: string,
  bodyString: string,
  salt: string,
): Promise<string> {
  const enc = new TextEncoder();
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(`${bodyString}|${salt}`));
  const hashHex = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  const payloadWithSalt = `${hashHex}${salt}`;

  const rawKey = enc.encode(merchantKey.padEnd(16, '0').slice(0, 16));
  const aesKey = await crypto.subtle.importKey(
    'raw',
    rawKey,
    { name: 'AES-CBC' },
    false,
    ['encrypt'],
  );
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-CBC', iv: enc.encode(PAYTM_AES_IV) },
    aesKey,
    enc.encode(payloadWithSalt),
  );
  return btoa(String.fromCharCode(...new Uint8Array(encrypted)));
}

async function verifyPaytmAesChecksum(
  merchantKey: string,
  bodyString: string,
  checksumBase64: string,
): Promise<boolean> {
  const enc = new TextEncoder();
  const rawKey = enc.encode(merchantKey.padEnd(16, '0').slice(0, 16));
  const aesKey = await crypto.subtle.importKey(
    'raw',
    rawKey,
    { name: 'AES-CBC' },
    false,
    ['decrypt'],
  );
  const bytes = Uint8Array.from(atob(checksumBase64), (c) => c.charCodeAt(0));
  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-CBC', iv: enc.encode(PAYTM_AES_IV) },
    aesKey,
    bytes,
  );
  const plain = new TextDecoder().decode(decrypted);
  if (plain.length < 68) return false;
  const hashHex = plain.slice(0, 64);
  const salt = plain.slice(64);
  const expected = await crypto.subtle.digest('SHA-256', enc.encode(`${bodyString}|${salt}`));
  const expectedHex = Array.from(new Uint8Array(expected))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return timingSafeEqual(hashHex, expectedHex);
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function createPaytmAdapter(options: {
  mode: 'mock' | 'staging' | 'production';
  mid?: string;
  merchantKey?: string;
}): PaytmAdapter {
  if (options.mode !== 'mock' && (!options.mid || !options.merchantKey)) {
    throw new Error('PAYTM_MID and PAYTM_MERCHANT_KEY are required for staging/production.');
  }

  const secret = options.merchantKey ?? 'thuli_local_mock_paytm_hmac_secret';
  const gatewayHost =
    options.mode === 'production'
      ? 'https://securegw.paytm.in'
      : options.mode === 'staging'
        ? 'https://securegw-stage.paytm.in'
        : 'http://localhost:9000';

  return {
    mode: options.mode,

    async initiateTransaction(params) {
      return {
        txnToken: `ptm_tok_${params.orderId}_${Date.now()}`,
        providerOrderId: params.orderId,
        gatewayHost,
      };
    },

    async signPayload(payload) {
      const canonical = `${payload.orderId}|${payload.txnId}|${payload.status}|${payload.amountPaise}`;
      if (options.mode === 'mock') {
        return computeHmacHex(secret, canonical);
      }
      return computePaytmAesChecksum(secret, canonical, '1234');
    },

    async verifyChecksum(payload) {
      const canonical = `${payload.orderId}|${payload.txnId}|${payload.status}|${payload.amountPaise}`;
      if (options.mode === 'mock') {
        const expected = await computeHmacHex(secret, canonical);
        return timingSafeEqual(expected, payload.checksum);
      }
      return verifyPaytmAesChecksum(secret, canonical, payload.checksum).catch(() => false);
    },

    async fetchTransactionStatus(orderId, expectedAmountPaise) {
      if (options.mode !== 'mock') {
        throw new Error('Live Paytm Transaction Status API activates after merchant verification.');
      }
      return {
        orderId,
        status: 'TXN_SUCCESS',
        amountPaise: expectedAmountPaise,
      };
    },

    async initiateRefund(orderId, _txnId, amountPaise) {
      if (options.mode !== 'mock') {
        throw new Error('Live Paytm Refund API activates after merchant verification.');
      }
      return {
        refundId: `rfnd_${orderId}_${Date.now()}`,
        status: 'PENDING',
        amountPaise,
      };
    },
  };
}
