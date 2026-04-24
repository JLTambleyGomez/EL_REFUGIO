import { NextRequest, NextResponse } from 'next/server';
import { prisma } from "@/lib/prisma";
import { siteUrl,telephone} from '@/lib/seo';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // 1. Verificar si el pago fue aprobado
    // Bold usa 'SALE_APPROVED' para transacciones exitosas
    const isApproved = body.type === 'SALE_APPROVED';
    const orderId = body.data?.metadata?.reference;

    const baseUrl = siteUrl;

    if (!isApproved) {
      console.log(`⚠️ Transaction not approved or different event type: ${body.type}`);
      return NextResponse.json({ received: true, message: 'Not an approved sale' });
    }

    if (!orderId) {
      console.error('❌ No reference (orderId) found in webhook metadata');
      return NextResponse.json({ error: 'Missing reference' }, { status: 400 });
    }

    
    // 2. Buscar la reserva previa en nuestra base de datos
    const booking = await prisma.booking.findUnique({ 
      where: { orderId: orderId } 
    });

    if (!booking) {
      console.error(`❌ Booking with orderId ${orderId} not found in database`);
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    // 3. Procesar solo si la reserva sigue en estado PENDING
    if (booking.status === 'PENDING') {
      console.log(`✅ Processing approved payment for: ${booking.userEmail}`);

      // Actualizamos el estado a APPROVED en la DB inmediatamente
      await prisma.booking.update({
        where: { id: booking.id },
        data: { status: 'APPROVED' }
      });


      // 4. Ejecutar integraciones externas (Calendar y Email)
      // Usamos Promise.allSettled para que si una falla, no bloquee la otra
      const results = await Promise.allSettled([
        // Bloquear en Google Calendar
        fetch(`${baseUrl}/api/calendar`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            cabanaId: booking.cabanaId, 
            startDate: booking.startDate, 
            endDate: booking.endDate, 
            summary: `Booking: ${booking.userName} - ${booking.userEmail}` 
          }),
        }),

        // Enviar confirmación por Email
        fetch(`${baseUrl}/api/send-email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: booking.userEmail,
            subject: 'Your stay at Îkü Amazonas is confirmed!',
            message: `
              <div style="font-family: 'Helvetica', sans-serif; color: #1c1917; max-width: 600px; margin: auto; border: 1px solid #e7e5e4; padding: 40px; border-radius: 20px;">
                <h1 style="font-style: italic; font-weight: 300; color: #a3e635;">Your jungle escape awaits</h1>
                <p>Hello <strong>${booking.userName}</strong>,</p>
                <p>We are delighted to confirm your reservation. Your payment has been processed successfully.</p>
                
                <div style="background-color: #f5f5f4; padding: 20px; border-radius: 12px; margin: 20px 0;">
                  <p style="margin: 5px 0;"><strong>Cabin:</strong> Cabin #${booking.cabanaId}</p>
                  <p style="margin: 5px 0;"><strong>Check-in:</strong> ${new Date(booking.startDate).toLocaleDateString('en-US', { dateStyle: 'full' })}</p>
                  <p style="margin: 5px 0;"><strong>Check-out:</strong> ${new Date(booking.endDate).toLocaleDateString('en-US', { dateStyle: 'full' })}</p>
                  <p style="margin: 5px 0;"><strong>Total Paid:</strong> $${booking.totalAmount.toLocaleString()} COP</p>
                  <p style="margin: 5px 0;"><strong>Order ID:</strong> ${booking.orderId}</p>
                </div>

                <p>Our team is already preparing everything for your arrival. If you have any questions or need special assistance, contact us at whatsapp: <strong>${telephone}</strong>.</p>
                
                <p style="margin-top: 30px;">See you in the Amazon,</p>
                <p style="font-weight: bold; color: #a3e635;">Îkü Amazonas Team</p>
              </div>
            `
          }),
        }),

        fetch(`${baseUrl}/api/send-email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: "ikuamazonas@gmail.com",
            subject: 'tienes una nueva reserva!',
            message: `
              <div style="font-family: 'Helvetica', sans-serif; color: #1c1917; max-width: 600px; margin: auto; border: 1px solid #e7e5e4; padding: 40px; border-radius: 20px;">
                <h1 style="font-style: italic; font-weight: 300; color: #a3e635;">Your jungle escape awaits</h1>
                <p>la reserva para  <strong>${booking.userName}</strong>,</p>
                <p>a sido confirmada.</p>
                
                <div style="background-color: #f5f5f4; padding: 20px; border-radius: 12px; margin: 20px 0;">
                  <p style="margin: 5px 0;"><strong>Cabin:</strong> Cabin #${booking.cabanaId}</p>
                  <p style="margin: 5px 0;"><strong>Check-in:</strong> ${new Date(booking.startDate).toLocaleDateString('en-US', { dateStyle: 'full' })}</p>
                  <p style="margin: 5px 0;"><strong>Check-out:</strong> ${new Date(booking.endDate).toLocaleDateString('en-US', { dateStyle: 'full' })}</p>
                  <p style="margin: 5px 0;"><strong>Total Paid:</strong> $${booking.totalAmount.toLocaleString()} COP</p>
                  <p style="margin: 5px 0;"><strong>Order ID:</strong> ${booking.orderId}</p>
                </div>

                <p>Puedes ver en el calendario en la página web.</p>
                
                <p style="font-weight: bold; color: #a3e635;">Îkü Amazonas Team</p>
              </div>
            `
          }),
        })

      ]);

      // Log de resultados de las promesas
      results.forEach((result, index) => {
        if (result.status === 'rejected') {
          console.error(`❌ Integration ${index === 0 ? 'Calendar' : 'Email'} failed:`, result.reason);
        }
      });

      console.log(`🚀 Webhook processing finished for ${orderId}`);
    } else {
      console.log(`ℹ️ Booking ${orderId} was already processed (Status: ${booking.status})`);
    }

    return NextResponse.json({ received: true }, { status: 200 });

  } catch (error: any) {
    console.error('🔥 Critical error in Bold Webhook:', error);
    return NextResponse.json({ message: 'Internal Server Error', error: error.message }, { status: 500 });
  }
}