import { PrismaClient } from '@prisma/client';
import { CreateDoctorInput } from '../../presentation/schemas/doctor.schema';
import { PaginationParams } from '../utils/pagination';

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  consultationFee: number;
  createdAt: Date;
  updatedAt: Date;
}

export class DoctorRepository {
  constructor(private prisma: PrismaClient) {}

  async findById(id: string): Promise<Doctor | null> {
    const doctor = await this.prisma.doctor.findUnique({
      where: { id },
    });

    if (!doctor) {
      return null;
    }

    return {
      id: doctor.id,
      name: doctor.name,
      specialty: doctor.specialty,
      consultationFee: Number(doctor.consultationFee),
      createdAt: doctor.createdAt,
      updatedAt: doctor.updatedAt,
    };
  }

  async create(data: CreateDoctorInput): Promise<Doctor> {
    const doctor = await this.prisma.doctor.create({
      data: {
        name: data.name,
        specialty: data.specialty,
        consultationFee: data.consultationFee,
      },
    });

    return {
      id: doctor.id,
      name: doctor.name,
      specialty: doctor.specialty,
      consultationFee: Number(doctor.consultationFee),
      createdAt: doctor.createdAt,
      updatedAt: doctor.updatedAt,
    };
  }

  async findAll(pagination: PaginationParams) {
    const skip = (pagination.page - 1) * pagination.pageSize;

    const [doctors, total] = await Promise.all([
      this.prisma.doctor.findMany({
        skip,
        take: pagination.pageSize,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.doctor.count(),
    ]);

    return {
      data: doctors.map((doctor) => ({
        id: doctor.id,
        name: doctor.name,
        specialty: doctor.specialty,
        consultationFee: Number(doctor.consultationFee),
        createdAt: doctor.createdAt,
        updatedAt: doctor.updatedAt,
      })),
      total,
    };
  }
}
