
import { SignJWT, jwtVerify } from "jose";

const secret = process.env.AUTH_SECRET;

if (!secret || secret.length < 32) {
  throw new Error(
    "AUTH_SECRET não configurada ou inválida. Verifique o arquivo .env."
  );
}

const secretKey = new TextEncoder().encode(secret);

const issuer = "odonto-prime";
const audience = "odonto-prime-admin";

export async function createSessionToken(userId: string) {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuer(issuer)
    .setAudience(audience)
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(secretKey);
}

export async function verifySessionToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, secretKey, {
      issuer,
      audience,
    });

    if (!payload.sub) {
      return null;
    }

    return {
      userId: payload.sub,
    };
  } catch {
    return null;
  }
}
