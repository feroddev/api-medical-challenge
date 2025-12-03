import { PrismaClient } from '@prisma/client';

export class DoctorRepository {
  constructor(private prisma: PrismaClient) {}

  async findById(id: string) {
    return this.prisma.doctor.findUnique({
      where: { id },
    });
  }
}
