export interface PatientWithAppointments {
  patient: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
  };
  appointments: Array<{
    id: string;
    doctorId: string;
    date: Date;
    time: string;
    status: string;
    doctor: {
      id: string;
      name: string;
      specialty: string;
      consultationFee: any;
    };
    createdAt: Date;
    updatedAt: Date;
  }>;
  totalAppointments?: number;
}

