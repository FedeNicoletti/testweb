import crypto from "node:crypto"
export function verifySignature(signature: string, reqId: string, id: string) {
  const xSignature = signature; // Assuming headers is an object containing request headers
  const xRequestId = reqId; // Assuming headers is an object containing request headers

  // Obtain Query params related to the request URL
  const dataID = id;

  // Separating the x-signature into parts
  const parts = xSignature.split(',');

  // Initializing variables to store ts and hash
  let ts;
  let hash;

  // Iterate over the values to obtain ts and v1
  parts.forEach((part: string) => {
    // Split each part into key and value
    const [key, value] = part.split('=');
    if (key && value) {
      const trimmedKey = key.trim();
      const trimmedValue = value.trim();
      if (trimmedKey === 'ts') {
        ts = trimmedValue;
      } else if (trimmedKey === 'v1') {
        hash = trimmedValue;
      }
    }
  });

  // Obtain the secret key for the user/application from Mercadopago developers site
  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;

  // Generate the manifest string
  const manifest = `id:${dataID};request-id:${xRequestId};ts:${ts};`;

  // Create an HMAC signature
  const hmac = crypto.createHmac('sha256', secret as string);
  hmac.update(manifest);

  // Obtain the hash result as a hexadecimal string
  const sha = hmac.digest('hex');
  return sha === hash
}
