
import { prisma } from "@/lib/prisma";
import AppointmentFormClient from "./appointment-form-client";

export default async function AppointmentForm() {
  const services = await prisma.service.findMany({
    where: {
      isActive: true,
    },
    orderBy: {
      name: "asc",
    },
    select: {
      id: true,
      name: true,
      durationMinutes: true,
      professionals: {
        where: {
          isActive: true,
        },
        orderBy: {
          name: "asc",
        },
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  return <AppointmentFormClient services={services} />;
}
