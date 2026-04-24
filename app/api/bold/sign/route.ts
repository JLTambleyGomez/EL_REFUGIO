import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(request: Request) {
  const { orderId, amount, currency } = await request.json();

  // 1. Tu Clave Secreta (BÚSCALA EN TU DASHBOARD DE BOLD)
  // Guárdala en tu archivo .env como BOLD_SECRET_KEY
  const secretKey = process.env.BOLD_SECRET_KEY; 

  // 2. Concatenar en el orden exacto: orderId + amount + currency + secretKey
  const dataToSign = `${orderId}${amount}${currency}${secretKey}`;

  // 3. Generar el Hash SHA256
  const signature = crypto
    .createHash('sha256')
    .update(dataToSign)
    .digest('hex');

  return NextResponse.json({ signature });
}