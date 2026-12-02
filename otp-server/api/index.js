import { handleRequest } from '../lib/otp-core.mjs';

export default async function handler(req, res) {
  return handleRequest(req, res);
}
