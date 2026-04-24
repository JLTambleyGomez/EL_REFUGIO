import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";

// export async function POST(request: Request) {
//   try {
//     // 1. Datos del administrador (puedes hardcodearlos o enviarlos en el body)
//     const adminEmail = "admin@ecohotel.com"; 
//     const adminPassword = "."; // 👈 Cambia esto
//     const adminName = "Super Admin";

//     // 2. Hashear la contraseña (¡Súper importante!)
//     const saltRounds = 10;
//     const hashedPassword = await bcrypt.hash(adminPassword, saltRounds);

//     // 3. Usar upsert para crear o actualizar
// // 3. Crear usuario (Dará error si el email ya existe en la DB)
// const user = await prisma.user.create({
//   data: {
//     email: adminEmail,
//     name: adminName,
//     password: hashedPassword,
//     admin: true,
//   },
// });
//     // 4. Retornar respuesta exitosa (sin devolver el password)
//     return NextResponse.json({
//       message: "Usuario administrador configurado con éxito",
//       user: {
//         id: user.id,
//         email: user.email,
//         admin: user.admin,
//       },
//     }, { status: 201 });

//   } catch (error: any) {
//     console.error("🔥 Error en el script de creación:", error);
//     return NextResponse.json(
//       { error: "Error al crear el admin", details: error.message },
//       { status: 500 }
//     );
//   }
// }